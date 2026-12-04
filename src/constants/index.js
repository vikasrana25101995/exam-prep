export const APP_NAME = 'ExamPrep';

// Add a new paper here and flip `live` when its tests are ready.
export const EXAMS = [
  { id: 'banking', name: 'Banking', papers: 'IBPS PO · SBI PO · Clerk', live: true },
  { id: 'ssc', name: 'SSC CGL', papers: 'Tier 1 · Tier 2', live: true },
  { id: 'railways', name: 'RRB', papers: 'NTPC CBT 1 · CBT 2', live: true },
  { id: 'insurance', name: 'Insurance', papers: 'LIC AAO · NIACL', live: false },
];

export const STAGES = [
  { id: 'prelims', name: 'Prelims' },
  { id: 'mains', name: 'Mains' },
];

export const examName = (id) => EXAMS.find((e) => e.id === id)?.name ?? id;
export const stageName = (id) => STAGES.find((s) => s.id === id)?.name ?? id;

// Public address for SEO (canonical URLs, sitemap, share images). Same SITE_URL as the reset-email links.
export const SITE_URL = (process.env.SITE_URL || 'https://exam-prep.co.in').replace(/\/$/, '');
export const SITE_DESCRIPTION = 'Full-length online mock tests for IBPS PO, SBI PO, Clerk, SSC CGL and RRB NTPC with section-wise analysis, answer review and topic practice. Start free.';
