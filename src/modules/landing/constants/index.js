export const FEATURES = [
  { title: 'Full-length timed mocks', body: 'Real exam pattern, section timers and a question palette, so test day feels familiar.' },
  { title: 'Section-wise analysis', body: 'Score, accuracy and time for every section, so you know exactly where marks slip.' },
  { title: 'Answer review', body: 'Go back through every question after submitting and see the right answer beside yours.' },
  { title: 'Topic practice', body: 'Pick a section and topics, set the clock, and drill a fresh set from the question bank.' },
];

// Sample numbers for the hero preview card.
export const PREVIEW = {
  title: 'IBPS PO Prelims · Mock 07',
  score: '71.25',
  max: '100',
  sections: [
    { name: 'English', pct: 78 },
    { name: 'Quant', pct: 62 },
    { name: 'Reasoning', pct: 84 },
  ],
};

// Priced under the market (Dec 2026: Testbook Pass ~₹749/yr, Adda247 Prime ₹399–999/yr per exam).
// ponytail: no billing is wired up yet; every CTA goes to /login.
export const PLANS = [
  {
    name: 'Free',
    price: '₹0',
    period: 'forever',
    features: ['1 free mock per exam, every month', '20 practice questions a day', 'Answer review'],
    cta: 'Start free',
  },
  {
    name: 'Pro',
    price: '₹99',
    period: 'per month',
    features: ['All mock tests', 'Unlimited topic practice', 'Section-wise analysis', 'Answer review'],
    cta: 'Go Pro',
    featured: true,
  },
  {
    name: 'Pro Yearly',
    price: '₹599',
    period: 'per year',
    note: 'Save 49%',
    features: ['Everything in Pro', '12 months access', 'New mocks as they release'],
    cta: 'Get yearly',
  },
];

// ponytail: the address is a guess from the README's domain; set the real inbox (and add phone/WhatsApp) here.
export const CONTACT = {
  email: 'support@exam-prep.co.in',
  hours: 'Mon–Sat, 10am–7pm IST',
};
