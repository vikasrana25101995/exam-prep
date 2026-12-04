-- Paid Pro (Razorpay subscriptions). Run once in Supabase → SQL Editor BEFORE deploying.
-- A student has Pro while pro_until is in the future; the role column is unchanged ("pro" = free Pro).
alter table public.profiles
  add column if not exists pro_until timestamptz,
  add column if not exists razorpay_subscription_id text unique,
  add column if not exists subscription_plan text,    -- 'monthly' | 'yearly'
  add column if not exists subscription_status text;  -- Razorpay status, or 'cancelling' after a cancel at cycle end

notify pgrst, 'reload schema';
