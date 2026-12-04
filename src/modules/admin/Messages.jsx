import s from './style/index.module.scss';

const when = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

// messages: rows from contact_messages, newest first.
export default function Messages({ messages }) {
  return (
    <main className={s.page}>
      <header className={s.head}>
        <div>
          <p className={s.kicker}>Admin</p>
          <h1>Messages</h1>
        </div>
        <span className={s.muted}>{messages.length} from the contact form</span>
      </header>

      {messages.length === 0 ? (
        <section className={s.card}><p className={s.muted}>No messages yet.</p></section>
      ) : messages.map((m) => (
        <article key={m.id} className={`${s.card} ${s.message}`}>
          <header>
            <strong>{m.name}</strong>
            <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: your message to ExamPrep')}`}>{m.email}</a>
            <time dateTime={m.created_at} className={s.muted}>{when(m.created_at)}</time>
          </header>
          <p>{m.message}</p>
        </article>
      ))}
    </main>
  );
}
