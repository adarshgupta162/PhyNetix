# PhyNetix 50-point product audit — 2026-12-07

Scope: source inspection of main 9de1d2b, live production deployment, and read-only database schema/RLS/advisory inspection. Existing examination interface source is unchanged. Status ‘Patched’ denotes a code change, not an independently verified end-to-end fix. Related problems are grouped into implementation commits, and the final checklist must be revalidated after deployment.

| # | Finding | Evidence | Status |
|---:|---|---|---|
| 1 | Signup alias opens login rather than signup | src/App.tsx | Patched |
| 2 | Password recovery callback does not offer new password form | src/pages/AuthPage.tsx | Patched |
| 3 | Signed-in user redirected away from password reset request | src/pages/AuthPage.tsx | Patched |
| 4 | Recovery form lacks password confirmation | src/pages/AuthPage.tsx | Patched |
| 5 | Invalid reset email not validated | src/pages/AuthPage.tsx | Patched |
| 6 | OAuth failure may leave redirect spinner visible | src/pages/AuthPage.tsx | Patched |
| 7 | Remember-me toggle does not control auth persistence | src/pages/AuthPage.tsx | Patched |
| 8 | Deep links lost when authentication is required | src/components/layout/StudentWorkspaceLayout.tsx | Patched |
| 9 | Return URLs must be constrained to internal destinations | src/lib/productIntegrity.ts | Patched |
| 10 | Old role response may overwrite a new account's authorization UI | src/hooks/useAuth.tsx | Patched |
| 11 | Unassigned staff role can be selected in UI state | src/hooks/useStaffRoles.tsx | Patched |
| 12 | Old staff role state survives account change | src/hooks/useStaffRoles.tsx | Patched |
| 13 | Sign-out errors are ignored | src/hooks/useAuth.tsx | Patched |
| 14 | Contact form reports success without sending anything | src/pages/ContactPage.tsx | Patched (email draft, not hosted ticket system) |
| 15 | Contact form fields have no submission names or size constraints | src/pages/ContactPage.tsx | Patched |
| 16 | Unverified office address and response promises | src/pages/ContactPage.tsx | Patched |
| 17 | Inactive or revoked enrollment is shown as active | src/hooks/useEnrollment.tsx | Patched |
| 18 | Expired enrollment included in batch lists | src/hooks/useEnrollment.tsx | Patched |
| 19 | Completed payment masquerades as real enrollment | src/hooks/useEnrollment.tsx | Patched |
| 20 | Enrolled-batch-ID hook ignores expiry and revocation | src/hooks/useEnrollment.tsx | Patched |
| 21 | Test library silently treats failed API queries as empty data | src/pages/TestLibrary.tsx | Patched |
| 22 | Test library uses unordered attempt selection | src/pages/TestLibrary.tsx | Patched |
| 23 | Test library ignores additional allowed time | src/pages/TestLibrary.tsx | Patched |
| 24 | Expired but unfinished attempt incorrectly shown as completed | src/pages/TestLibrary.tsx | Patched |
| 25 | Test availability uses first date rather than later unlock date | src/pages/TestLibrary.tsx | Patched |
| 26 | Unpublished test cards may appear in student library | src/pages/TestLibrary.tsx | Patched |
| 27 | Batch detail failure appears as not found | src/pages/BatchDetailsPage.tsx | Patched |
| 28 | Batch tests loading/error states appear as empty section | src/pages/BatchDetailsPage.tsx | Patched |
| 29 | Batch details ignore individual test unlock date | src/pages/BatchDetailsPage.tsx | Patched |
| 30 | Active but unpublished batches advertised to students | src/hooks/useBatches.tsx; src/components/landing/TestSeriesSection.tsx | Patched |
| 31 | Batch catalog lacks error recovery | src/components/batch/BatchCatalog.tsx | Patched |
| 32 | Checkout allows repeated initiation clicks | src/pages/CheckoutPage.tsx | Patched |
| 33 | Gateway script loading has no timeout | src/pages/CheckoutPage.tsx | Patched |
| 34 | Unconfirmed payment prompts unsafe repeat payment | src/pages/CheckoutPage.tsx | Patched (session guard; reconciliation still needed) |
| 35 | Coupon price can remain stale after changing code | src/pages/CheckoutPage.tsx | Patched |
| 36 | Enrollment cache not invalidated after purchase | src/pages/CheckoutPage.tsx | Patched |
| 37 | Checkout ignores enrollment deadline or inactive publication | src/pages/CheckoutPage.tsx | Patched (UI only) |
| 38 | DPP auto-submit captures stale answer state | src/pages/DPPPractice.tsx | Patched |
| 39 | DPP timer drifts when tab is throttled | src/pages/DPPPractice.tsx | Patched |
| 40 | DPP double submission and empty answer classification | src/pages/DPPPractice.tsx | Patched |
| 41 | DPP parseInt grading accepts invalid numeric answers | src/lib/productIntegrity.ts | Patched |
| 42 | DPP multiple answer sorting mutates data | src/lib/productIntegrity.ts | Patched |
| 43 | DPP direct page ignores release and enrollment checks | src/pages/DPPPractice.tsx | Patched (UI only; RLS pending) |
| 44 | DPP attempt writes fail silently | src/pages/DPPPractice.tsx | Patched |
| 45 | DPP solutions visible during timed practice | src/pages/DPPPractice.tsx | Patched (UI only; raw data still exposed) |
| 46 | Foundation study progress lost on refresh | src/pages/FoundationPracticePage.tsx; src/pages/FoundationCoursesPage.tsx | Patched (device-local) |
| 47 | Question bank and result bookmarks obscure request failure | src/pages/QuestionBankPage.tsx; src/pages/AnalysisPage.tsx | Patched (request-race review pending) |
| 48 | Sitemap includes missing/private routes and social metadata is wrong | public/sitemap.xml; index.html | Patched |
| 49 | DPP server trusts client score and broad read policy exposes restricted questions | Live dpp_attempts/dpp_questions RLS | Patched: restrictive access policies and server scoring; rollback test passed and live migration applied |
| 50 | Commercial release security and content quality not independently certified | Supabase advisors; previous dependency audit; content/launch | Open: RPC privilege review, dependency upgrades, payment reconciliation, real browser E2E and independent academic review |

## Release gates and limitations
- Preview build and CI must pass before merging. Current automated tests cover pure logic, not an authenticated user journey.
- DPP access and scoring now have server-side guards. Live DPP restrictive release/entitlement rules and server grading were applied after rollback-only smoke tests. DPPs remain learning practice, not secure examinations. Institutional role browser journeys remain unverified.
- Live advisor reported 27 anonymously callable SECURITY DEFINER functions. Some are intentional helpers for RLS, others are trigger-only or admin RPCs; do not revoke blindly. Review grants, callers, privilege checks and search paths, then test each role.
- Verify recovery-email redirect allowlist and actual password-reset delivery, Google/Apple OAuth, payment sandbox and retry reconciliation. Contact opens an email draft; mailbox delivery is not verified. Device-local progress is not cloud synchronization.
- The source bank is largely parameterized foundation practice; independent academic review and full curriculum coverage remain necessary.
- Additional schema mismatch: live tests table does not have total_questions/total_marks despite UI reading these optional fields. Derive accurate public metadata without reading answer keys; future migration required.

## Related discovery: empty DPP section
Production held zero DPP sets and questions. Seeded 15 public untimed foundation sets with 150 distinct bank questions not used in the mock papers. Server scoring migration was applied after a rollback-only access/score test; the source and reproducible seed are tracked under `docs/staging-review`. Counter-maintenance RPC is now restricted to the trusted server. Full browser and gateway verification remain release gates.

## Related commerce security finding
The paid platform batch previously had a join code and the old RPC accepted it as free enrollment. The corrected RPC restricts joining to active institute invitations, enforces enrollment deadlines, checks active entitlement and revokes anonymous access; a rollback-only test confirmed the paid-platform bypass is rejected. Existing enrollments were not altered.
