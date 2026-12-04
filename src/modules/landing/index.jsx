import Link from 'next/link';
import Logo from '@/components/Logo';
import { APP_NAME, EXAMS, SITE_DESCRIPTION, SITE_URL } from '@/constants';
import { HERO } from '@/modules/auth/constants';
import { CONTACT, FEATURES, PLANS, PREVIEW } from './constants';
import ContactForm from './ContactForm';
import { turnstileKeys } from './service';
import s from './style/index.module.scss';

// Structured data so search engines know the site, its name and its plans.
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', name: APP_NAME, url: SITE_URL, description: SITE_DESCRIPTION, inLanguage: 'en-IN' },
    { '@type': 'Organization', name: APP_NAME, url: SITE_URL, email: CONTACT.email, logo: `${SITE_URL}/favicon.ico` },
    {
      '@type': 'Product',
      name: `${APP_NAME} mock test plans`,
      description: SITE_DESCRIPTION,
      brand: { '@type': 'Brand', name: APP_NAME },
      offers: PLANS.map((p) => ({
        '@type': 'Offer', name: p.name, price: p.price.replace(/[^\d]/g, ''), priceCurrency: 'INR', url: `${SITE_URL}/#pricing`,
      })),
    },
  ],
};

export default function LandingPage() {
  return (
    <div className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, '\\u003c') }} />
      <header className={s.nav}>
        <span className={s.brand}><Logo /> {APP_NAME}</span>
        <nav className={s.navLinks}>
          <a href="#pricing">Pricing</a>
          <a href="#contact">Contact</a>
          <Link href="/login" className={s.navLink}>Log in</Link>
        </nav>
      </header>

      <section className={s.hero} aria-label="Introduction">
        <div>
          <p className={s.tag}>Mock tests for Banking · SSC · Railways</p>
          <h1 className={s.heroTitle}>{HERO.title[0]}<br />{HERO.title[1]}</h1>
          <p className={s.heroText}>{HERO.body}</p>
          <Link href="/login" className={s.cta}>Start practising</Link>
        </div>

        <div className={s.preview} aria-hidden="true">
          <p className={s.previewTitle}>{PREVIEW.title}</p>
          <p className={s.score}>
            <span className="mono">{PREVIEW.score}</span><small> / {PREVIEW.max}</small>
          </p>
          {PREVIEW.sections.map((sec) => (
            <div key={sec.name} className={s.bar}>
              <span>{sec.name}</span>
              <div className={s.track}><div style={{ width: `${sec.pct}%` }} /></div>
              <span className="mono">{sec.pct}%</span>
            </div>
          ))}
        </div>
      </section>

      <main className={s.main}>
        <section>
          <h2 className={s.h2}>Exams covered</h2>
          <ul className={s.exams}>
            {EXAMS.map((e) => (
              <li key={e.id} className={s.exam}>
                <strong>{e.name}</strong>
                <span>{e.papers}</span>
                {!e.live && <em className={s.soon}>Soon</em>}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className={s.h2}>Built for serious practice</h2>
          <ul className={s.features}>
            {FEATURES.map((f) => (
              <li key={f.title} className={s.feature}>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className={s.h2}>How it works</h2>
          <ol className={s.steps}>
            {HERO.steps.map((step, i) => (
              <li key={step} className={s.step}>
                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                {step}
              </li>
            ))}
          </ol>
        </section>

        <section id="pricing">
          <h2 className={s.h2}>Pricing</h2>
          <ul className={s.plans}>
            {PLANS.map((p) => (
              <li key={p.name} className={p.featured ? `${s.plan} ${s.featured}` : s.plan}>
                <h3>{p.name} {p.note && <em className={s.save}>{p.note}</em>}</h3>
                <p className={s.price}><strong>{p.price}</strong> <span>{p.period}</span></p>
                <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
                <Link href={p.href ?? '/login'} className={p.featured ? s.cta : s.ghost}>{p.cta}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="contact" className={s.contact}>
          <div>
            <h2 className={s.h2}>Contact us</h2>
            <p>Questions about mocks, Pro or your account? Send us a message and we reply within one working day.</p>
          </div>
          <ContactForm siteKey={turnstileKeys().site} />
        </section>

        <section className={s.final}>
          <h2>Your next mock is waiting.</h2>
          <Link href="/login" className={s.cta}>Log in to begin</Link>
        </section>
      </main>

      <footer className={s.footer}>© {new Date().getFullYear()} {APP_NAME} · <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></footer>
    </div>
  );
}
