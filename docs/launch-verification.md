# Launch verification and release gates

## Reproducible checks
- `npm ci`
- `npm test` (frontend and edge scoring plus calibration)
- `npm run content:generate` then confirm no content diff
- `npm run content:seed` (generates SQL, does not contact a database)
- `npm run build`

## Staging database checks before publication
1. Inspect live schema, RLS policies, role checks and Supabase security advisories. Compare with tracked migrations; verify that question keys and solutions cannot be queried by unauthorized users before release.
2. Review every item for accuracy, solution completeness, curriculum fit and difficulty. The 1,140 practice items include parameterized foundation variants and 60 standard-level items; they are not official PYQs and not secure assessment content.
3. Run the generated draft-only seed on staging. Verify 1,140 staff-library questions, 10 unpublished tests, 750 distinct test questions, 30 test subjects, 60 sections and one inactive batch. Review item images and scores in the existing test interface before enabling any draft.
4. Test student signup, profile completion, batch enrollment, checkout in payment sandbox, test start/resume, timer/autosubmit, answer persistence, delayed result, review/solutions, numerical and multiple-correct scoring, admin/staff access and institute isolation. Verify failures and retry behavior on mobile and desktop.
5. Calibrate percentile estimates with defensible difficulty-specific score/percentile anchors; never claim official percentile or use invented data.
6. Confirm Supabase edge function deployments use the same scoring source as the frontend. Audit security and backups; review environment configuration, past Git history and any genuinely exposed credentials before rotating them.
7. Check accessibility, error logs, performance, payment refunds, privacy terms, and product claims. Publish after all gates pass, with rollback available.

Production should not be promoted solely because a Vercel bundle built successfully.

## Additional release gates

The static audit found inconsistent historical commerce table definitions and permissive payment policies. The branch contains server-side payment/order and enrollment/attempt guards plus unit tests and a rollback-only SQL policy review. Verify actual live columns and policies, enrollment expiry, staff permissions, captured-payment reconciliation, coupon concurrency, webhook idempotency, direct test purchases if supported, and the correct-answer/attempt RLS model before deploying any edge functions. These are draft changes, not a verified live security fix. The npm audit still reports dependencies requiring major upgrades or replacement; assess those before launch.
