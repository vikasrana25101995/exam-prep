import Link from 'next/link';
import { notFound } from 'next/navigation';
import AppShell from '@/components/Sidebar';
import TestRunner from '@/modules/test';
import { requireUser } from '@/modules/auth/service';
import { mockLimitMsg } from '@/modules/test/constants';
import { getTest, lockedMockExams, toPublicTest } from '@/modules/test/service';
import d from '@/modules/dashboard/style/index.module.scss';

export default async function Page({ params }) {
  const user = await requireUser();
  const test = await getTest((await params).id);
  if (!test) notFound();
  if ((await lockedMockExams(user))?.includes(test.exam)) {
    return (
      <AppShell user={user}>
        <main className={d.page}>
          <section className={`${d.card} ${d.empty}`}>
            <h3>Free mock used</h3>
            <p className={d.info}>{mockLimitMsg(test.exam)}</p>
            <Link href="/tests" className={d.startBtn}>Back to tests</Link>
          </section>
        </main>
      </AppShell>
    );
  }
  return <TestRunner test={toPublicTest(test)} />;
}
