# PhyNetix launch content (draft)

1,140 original practice items (380 per subject): 1,080 parameterized foundation items plus 60 authored standard-level problems, with worked solutions. The 10 PCM mock manifests select 750 distinct bank items: 20 single-correct and 5 numerical per subject, 75 items / 300 marks / 180 minutes per paper. Each mock includes six of the authored standard problems; the remaining items are foundation practice. They are foundation practice, not claimed to be representative of JEE difficulty or official PYQs. The generator validates unique stems, answer option uniqueness, counts and non-overlap. Subject matter and actual difficulty still require human editorial review before publication. Images are original SVG schematics, not external images.

Import the three CSVs via Admin → Bulk Import after preview and editorial review. The tags contain stable question IDs; do not import the same CSV twice. Mock paper manifests map those IDs to the intended test sequence. Do not publish before testing live database permissions, solution visibility, scoring and student flow. No DB writes are performed by the generator.

## Practice and draft import

The branch includes `/question-bank/foundation`, a practice-only view with filters, diagrams, answer checks and explanations. Its progress is session-local. `npm run content:seed` builds `content/launch/generated/seed-drafts.sql`, a transactional, deterministic-ID import into the staff library and the existing test/batch schema. The ten tests are unpublished and the batch is inactive. Validate on a staging database before using the SQL; no automatic production migration is included. Use either the SQL seed or the manual CSV importer, not both. The foundation questions and keys are publicly available in this repository, so do not use these mock sets for secure or high-stakes assessment.

## Study courses

`/question-bank/foundation/courses` includes 45 authored introductory lessons (15 per subject), each with a core concept, solving method, worked example and link to relevant practice. This is a foundation revision library, not a full JEE course or a video course.
