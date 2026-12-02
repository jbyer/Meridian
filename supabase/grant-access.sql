-- Run once in the Supabase SQL Editor if the site shows "permission denied for table targets".
-- Lets the website's server-side secret key (service_role) use the tables.
-- The public (anon) key still gets nothing.

grant usage on schema public to service_role;
grant select, insert, update, delete on public.targets, public.activities to service_role;
