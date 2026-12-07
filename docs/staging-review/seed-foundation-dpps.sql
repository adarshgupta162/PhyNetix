-- 15 untimed foundation practice sets: 50 unused MCQs per PCM subject.
-- Stable deterministic UUIDs make reruns safe; no existing mock question is reused.
BEGIN;
WITH subjects(subject) AS (VALUES ('Physics'),('Chemistry'),('Mathematics')), sets AS (
 SELECT subject,n,md5('phynetix-dpp-foundation-v1:'||subject||':'||n)::uuid id FROM subjects CROSS JOIN generate_series(1,5) n
)
INSERT INTO public.dpps(id,title,description,subject,exam_type,difficulty,is_published,is_timed,duration_minutes,access_type,publish_date)
SELECT id,subject||' Foundation DPP '||lpad(n::text,2,'0'),'Ten original foundation MCQs with worked explanations. Untimed practice; review your mistakes after answering.',subject,'jee_mains','easy',true,false,NULL,'public',CURRENT_DATE
FROM sets ON CONFLICT(id) DO NOTHING;
WITH eligible AS (
 SELECT q.*,row_number() OVER(PARTITION BY subject ORDER BY md5(library_id),library_id) rn
 FROM public.phynetix_library q
 WHERE library_id LIKE 'PN26-%' AND question_type='single_choice' AND subject IN ('Physics','Chemistry','Mathematics')
   AND jsonb_typeof(options)='array' AND jsonb_array_length(options)=4 AND correct_answer#>>'{}' IN ('A','B','C','D')
   AND COALESCE(solution_text,'')<>'' AND NOT EXISTS(SELECT 1 FROM public.test_section_questions t WHERE t.library_question_id=q.id)
), selected AS (
 SELECT *,((rn-1)/10+1)::int set_number,((rn-1)%10+1)::int position FROM eligible WHERE rn<=50
)
INSERT INTO public.dpp_questions(id,dpp_id,question_number,order_index,sort_order,question_text,question_image_url,question_type,options,correct_answer,marks,negative_marks,solution_text,solution_image_url,difficulty)
SELECT md5('phynetix-dpp-question-v1:'||library_id)::uuid,
 md5('phynetix-dpp-foundation-v1:'||subject||':'||set_number)::uuid,
 position,position-1,position-1,question_text,question_image_url,'single_choice',
 (SELECT jsonb_agg(jsonb_build_object('id',o.value->>'label','text',o.value->>'text','image_url',o.value->>'image_url') ORDER BY o.ordinality) FROM jsonb_array_elements(options) WITH ORDINALITY o(value,ordinality)),
 correct_answer,marks,negative_marks,solution_text,solution_image_url,difficulty FROM selected
ON CONFLICT(id) DO NOTHING;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.dpps WHERE title ~ '^(Physics|Chemistry|Mathematics) Foundation DPP [0-9]{2}$')<>15 THEN RAISE EXCEPTION 'DPP count mismatch'; END IF;
 IF (SELECT count(*) FROM public.dpp_questions q JOIN public.dpps d ON d.id=q.dpp_id WHERE d.title ~ '^(Physics|Chemistry|Mathematics) Foundation DPP [0-9]{2}$')<>150 THEN RAISE EXCEPTION 'Question count mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM public.dpps d LEFT JOIN public.dpp_questions q ON q.dpp_id=d.id WHERE d.title ~ '^(Physics|Chemistry|Mathematics) Foundation DPP [0-9]{2}$' GROUP BY d.id HAVING count(q.id)<>10 OR sum(q.marks)<>40) THEN RAISE EXCEPTION 'Invalid set composition'; END IF;
END $$;
COMMIT;