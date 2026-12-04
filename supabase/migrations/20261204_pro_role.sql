-- "pro" role: Pro access without paying (testers, staff, giveaways). Run once in Supabase → SQL Editor.
-- Give someone Pro:  update public.profiles set role = 'pro'     where email = 'someone@example.com';
-- Take it back:      update public.profiles set role = 'student' where email = 'someone@example.com';
alter type public."Role" add value if not exists 'pro';

notify pgrst, 'reload schema';
