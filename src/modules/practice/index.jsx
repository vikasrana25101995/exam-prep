import Link from 'next/link';
import d from '@/modules/dashboard/style/index.module.scss';
import { FREE_PRACTICE_PER_DAY } from '@/modules/test/constants';
import Picker from './Picker';
import { clock, day, fmt } from './constants';
import s from './style/index.module.scss';

// left: free practice questions left today; null = no limit.
export default function Practice({ summary, history, left }) {
  return (
    <main className={d.page}>
      <header className={d.head}><div><p className={d.kicker}>Practice</p><h1>Practise questions</h1></div></header>
      <p className={`${d.info} ${s.intro}`}>Pick a section and topics, choose how many questions and how long, and see every answer when you submit. Practice questions are separate from mock tests and don’t count towards your mock scores.</p>
      {left !== null && <p className={`${d.info} ${s.intro}`}>Free plan: <strong>{left} of {FREE_PRACTICE_PER_DAY}</strong> practice questions left today. Go Pro for unlimited practice.</p>}
      <Picker summary={summary} left={left} />

      <section className={`${d.card} ${s.history}`} id="history">
        <div className={d.cardHead}><h3>Practice history</h3></div>
        {history.length === 0 ? <p className={d.info}>No practice yet. Your sessions will show up here.</p> : (
          // ponytail: every session in one table; paginate once students pile up hundreds.
          <div className={d.tableWrap}>
            <table className={d.table}>
              <thead><tr><th>Section</th><th>Date</th><th>Score</th><th>Correct</th><th>Wrong</th><th>Time</th><th></th></tr></thead>
              <tbody>
                {history.map((p) => (
                  <tr key={p.id}>
                    <td>{p.sectionName}<small className={s.sub}>{p.testTitle}</small></td>
                    <td>{day(p.submittedAt)}</td>
                    <td className="mono">{fmt(p.score)}/{p.max}</td>
                    <td className="mono">{p.correct}</td>
                    <td className="mono">{p.wrong}</td>
                    <td className="mono">{clock(p.timeUsedSec)} / {p.durationMin}:00</td>
                    <td><Link href={`/practice/${p.id}`} className={d.link}>Review</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
