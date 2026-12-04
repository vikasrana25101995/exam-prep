import 'server-only';
import { randomUUID } from 'crypto';
import { supabaseAdmin } from '@/lib/supabase';
import { FREE_MOCKS_PER_EXAM, FREE_PRACTICE_PER_DAY, periodStart } from '../constants';
import { scoreAttempt, scorePractice, snapshot } from './scoring';

// Tests, sections, questions and attempts live in Supabase (see the schema SQL).
// Read with the secret key, so RLS keeps answers away from the public API.
const db = () => supabaseAdmin();
const must = ({ data, error }) => {
  if (error) throw error;
  return data;
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const idOr = (id) => (UUID.test(id ?? '') ? id : randomUUID());
// timestamp(3) columns come back without a zone; they are stored in UTC.
const iso = (v) => v && new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(v) ? v : `${v}Z`).toISOString();
const byPosition = (a, b) => a.position - b.position;

const TEST_SELECT = '*, sections(*, questions(*))';
const toTest = (t) => ({
  id: t.id,
  title: t.title,
  exam: t.exam,
  stage: t.stage,
  negativeMark: t.negative_mark,
  createdAt: iso(t.created_at),
  ...(t.updated_at && { updatedAt: iso(t.updated_at) }),
  sections: t.sections.toSorted(byPosition).map((s) => ({
    id: s.id,
    name: s.name,
    durationMin: s.duration_min,
    questions: s.questions.toSorted(byPosition).map((q) => ({ id: q.id, text: q.text, options: q.options, answer: q.answer, topic: q.topic })),
  })),
});

const toAttempt = (a) => ({
  id: a.id,
  userId: a.user_id,
  testId: a.test_id,
  testTitle: a.test_title,
  exam: a.exam,
  stage: a.stage,
  submittedAt: iso(a.submitted_at),
  sections: a.sections,
  topics: a.topics,
  total: a.total,
  max: a.max,
  ...(a.questions !== undefined && { questions: a.questions }),
});
// Lists skip the question snapshots (big); the review page loads one.
const ATTEMPT_COLS = 'id, user_id, test_id, test_title, exam, stage, submitted_at, sections, topics, total, max';

// ponytail: several requests, not one transaction. Upserts run before deletes, so a failure
// leaves stale rows rather than losing any; move to a Postgres function if that bites.
async function writeTest(test) {
  const sections = test.sections.map((s) => ({ ...s, id: idOr(s.id), questions: s.questions.map((q) => ({ ...q, id: idOr(q.id) })) }));
  const questions = sections.flatMap((s) => s.questions.map((q, i) => ({
    id: q.id, section_id: s.id, position: i, text: q.text, options: q.options, answer: q.answer, topic: q.topic ?? '',
  })));

  must(await db().from('tests').upsert({
    id: test.id, title: test.title, exam: test.exam, stage: test.stage, negative_mark: test.negativeMark,
    ...(test.updatedAt && { updated_at: test.updatedAt }),
  }));
  must(await db().from('sections').upsert(sections.map((s, i) => ({ id: s.id, test_id: test.id, position: i, name: s.name, duration_min: s.durationMin }))));
  must(await db().from('questions').upsert(questions));

  // Drop whatever an edit removed (questions inside removed sections go by cascade).
  const list = (rows) => `(${rows.map((r) => r.id).join(',')})`;
  must(await db().from('sections').delete().eq('test_id', test.id).not('id', 'in', list(sections)));
  must(await db().from('questions').delete().in('section_id', sections.map((s) => s.id)).not('id', 'in', list(questions)));
}

export async function listTests() {
  return must(await db().from('tests').select(TEST_SELECT).order('created_at')).map(toTest);
}

export async function getTest(id) {
  if (!UUID.test(id ?? '')) return null;
  const row = must(await db().from('tests').select(TEST_SELECT).eq('id', id).maybeSingle());
  return row && toTest(row);
}

// What the browser gets while taking a test: no answers.
export function toPublicTest(test) {
  return {
    ...test,
    sections: test.sections.map((sec) => ({
      ...sec,
      questions: sec.questions.map(({ answer, ...qn }) => qn),
    })),
  };
}

// New test: fresh ids everywhere, so pasted JSON can't point at another test's rows.
export async function saveTest(test) {
  const full = { ...test, id: randomUUID(), sections: test.sections.map(({ id: _sid, ...s }) => ({ ...s, questions: s.questions.map(({ id: _qid, ...q }) => q) })) };
  await writeTest(full);
  return full;
}

// Keeps existing section/question ids so in-progress attempts still line up.
export async function updateTest(id, test) {
  if (!UUID.test(id ?? '')) return null;
  const found = must(await db().from('tests').select('id').eq('id', id).maybeSingle());
  if (!found) return null;
  await writeTest({ ...test, id, updatedAt: new Date().toISOString() });
  return true;
}

// Past attempts keep their scores and testTitle (test_id becomes null), so history survives a delete.
export async function deleteTest(id) {
  if (!UUID.test(id ?? '')) return;
  must(await db().from('tests').delete().eq('id', id));
}

export async function listAttempts(userId) {
  return must(await db().from('attempts').select(ATTEMPT_COLS).eq('user_id', userId).order('submitted_at')).map(toAttempt);
}

// ponytail: Supabase returns at most 1000 rows per request; page this once attempts grow past that.
export async function listAllAttempts() {
  return must(await db().from('attempts').select(ATTEMPT_COLS).order('submitted_at')).map(toAttempt);
}

export async function saveAttempt(user, test, responses) {
  const scored = scoreAttempt(test, responses);
  const row = must(await db().from('attempts').insert({
    user_id: user.id,
    test_id: test.id,
    test_title: test.title,
    exam: test.exam,
    stage: test.stage,
    submitted_at: new Date().toISOString(),
    ...scored,
    // Per-section snapshot so the review survives the test being edited.
    questions: test.sections.map((sec) => ({ name: sec.name, questions: snapshot(sec, responses) })),
  }).select(ATTEMPT_COLS).single());
  return toAttempt(row);
}

// questions is null for attempts made before review existed.
export async function getAttempt(id, userId) {
  if (!UUID.test(id ?? '')) return null;
  const row = must(await db().from('attempts').select().eq('id', id).eq('user_id', userId).maybeSingle());
  return row && toAttempt(row);
}

// Practice: one section at a time, kept apart from mock attempts so it never moves dashboard stats.
const toPractice = (p) => ({
  id: p.id,
  testId: p.test_id,
  testTitle: p.test_title,
  sectionName: p.section_name,
  durationMin: p.duration_min,
  timeUsedSec: p.time_used_sec,
  submittedAt: iso(p.submitted_at),
  correct: p.correct,
  wrong: p.wrong,
  score: p.score,
  max: p.max,
  ...(p.questions && { questions: p.questions }),
});

export async function savePractice(user, test, section, durationMin, timeUsedSec, responses) {
  const row = must(await db().from('practice_sessions').insert({
    user_id: user.id,
    test_id: test.id,
    test_title: test.title,
    section_name: section.name,
    duration_min: durationMin,
    time_used_sec: timeUsedSec,
    submitted_at: new Date().toISOString(),
    ...scorePractice(section, test.negativeMark, responses),
  }).select('id').single());
  return row.id;
}

// History rows skip the question snapshots; the review page loads one.
export async function listPractice(userId) {
  return must(await db().from('practice_sessions')
    .select('id, test_id, test_title, section_name, duration_min, time_used_sec, submitted_at, correct, wrong, score, max')
    .eq('user_id', userId).order('submitted_at', { ascending: false })).map(toPractice);
}

export async function getPractice(id, userId) {
  if (!UUID.test(id ?? '')) return null;
  const row = must(await db().from('practice_sessions').select().eq('id', id).eq('user_id', userId).maybeSingle());
  return row && toPractice(row);
}

// ---- Free plan limits. Both return null when the user has no limits (Pro, admin). ----
const isFree = (user) => user.role === 'student';

// Exams with no free mock left this month, counted from submitted attempts.
// ponytail: a free student can open two mocks before submitting either; the second submit is then refused.
export async function lockedMockExams(user) {
  if (!isFree(user)) return null;
  const rows = must(await db().from('attempts').select('exam')
    .eq('user_id', user.id).gte('submitted_at', periodStart(new Date(), 'month').toISOString()));
  const used = Object.groupBy(rows, (r) => r.exam);
  return Object.keys(used).filter((exam) => used[exam].length >= FREE_MOCKS_PER_EXAM);
}

// Practice questions left today (each session's max = its question count).
export async function freePracticeLeft(user) {
  if (!isFree(user)) return null;
  const rows = must(await db().from('practice_sessions').select('max')
    .eq('user_id', user.id).gte('submitted_at', periodStart(new Date(), 'day').toISOString()));
  return Math.max(0, FREE_PRACTICE_PER_DAY - rows.reduce((a, r) => a + r.max, 0));
}
