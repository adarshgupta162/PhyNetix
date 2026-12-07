-- REVIEW ONLY. Do not run against production without verifying all active payment policies and admin workflows.
-- Existing migrations contain permissive self-insert policies. All student checkout writes should go through the authenticated server-side order function.
BEGIN;
DROP POLICY IF EXISTS "Users can create own payments" ON public.payments;
DROP POLICY IF EXISTS "payments_insert_own" ON public.payments;
-- Inspect remaining policies; verify ordinary students cannot insert a completed payment or update protected columns.
SELECT policyname, cmd, roles, qual, with_check FROM pg_policies WHERE schemaname='public' AND tablename='payments';
ROLLBACK;
-- Deliberately rolled back. Convert to a reviewed migration only after staging authorization tests pass.
