// Paid plans. Each needs a Razorpay plan (Dashboard → Subscriptions → Plans) whose id goes in the env var.
// Prices here are only shown on the page; Razorpay charges what the plan says, so keep them in step.
export const BILLING_PLANS = {
  monthly: { name: 'Pro', price: '₹99', period: 'per month', env: 'RAZORPAY_PLAN_PRO_MONTHLY', months: 1, totalCount: 120 },
  yearly: { name: 'Pro Yearly', price: '₹599', period: 'per year', env: 'RAZORPAY_PLAN_PRO_YEARLY', months: 12, totalCount: 10 },
};
