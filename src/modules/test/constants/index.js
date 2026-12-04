import { examName } from '../../../constants'; // relative: scripts/check.mjs imports this file

export const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const STATUS = {
  answered: 'answered',
  notAnswered: 'notAnswered',
  notVisited: 'notVisited',
  marked: 'marked',
  answeredMarked: 'answeredMarked',
};

export const LEGEND = [
  { status: STATUS.answered, label: 'Answered' },
  { status: STATUS.notAnswered, label: 'Not answered' },
  { status: STATUS.notVisited, label: 'Not visited' },
  { status: STATUS.marked, label: 'Marked for review' },
];

export const storageKey = (testId) => `attempt:${testId}`;
export const practiceKey = (startedAt) => `practice:${startedAt}`;
export const MAX_PRACTICE_MIN = 180;

// Free plan (role "student"). Pro and admins have no limits. Keep in step with PLANS on the landing page.
export const FREE_MOCKS_PER_EXAM = 1; // each calendar month
export const FREE_PRACTICE_PER_DAY = 20; // questions
// Start of the current IST day or month, as a UTC Date.
const IST_MS = 5.5 * 3600e3;
export function periodStart(now, unit) {
  const d = new Date(now.getTime() + IST_MS);
  d.setUTCHours(0, 0, 0, 0);
  if (unit === 'month') d.setUTCDate(1);
  return new Date(d.getTime() - IST_MS);
}

export const mockLimitMsg = (exam) =>
  `You've used your free ${examName(exam)} mock for this month. It resets on the 1st, or go Pro (sidebar → Go Pro) for unlimited mocks.`;
export const practiceLimitMsg = (left) => (left
  ? `Free plan: only ${left} practice question${left === 1 ? '' : 's'} left today. Pick fewer, or go Pro for unlimited practice.`
  : `You've used today's ${FREE_PRACTICE_PER_DAY} free practice questions. Come back tomorrow, or go Pro for unlimited practice.`);
