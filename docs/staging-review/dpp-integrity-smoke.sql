BEGIN;
-- Apply dpp-integrity.sql in this transaction before the fixtures.
-- Restrict student DPP access to released practice and current entitlement.
DROP POLICY IF EXISTS "dpps_released_entitlement" ON public.dpps;
CREATE POLICY "dpps_released_entitlement" ON public.dpps AS RESTRICTIVE FOR SELECT TO authenticated USING (
 public.has_role(auth.uid(),'admin'::public.app_role)
 OR (institution_id IS NULL AND public.is_staff(auth.uid()))
 OR (institution_id IS NOT NULL AND public.is_institution_staff(institution_id))
 OR (is_published IS TRUE AND (publish_date IS NULL OR publish_date<=CURRENT_DATE)
   AND (institution_id IS NULL OR public.institution_is_active(institution_id))
   AND (
     (batch_id IS NULL AND institution_id IS NULL AND COALESCE(access_type,'public')='public')
     OR (batch_id IS NOT NULL AND EXISTS (
       SELECT 1 FROM public.batch_enrollments be WHERE be.batch_id=dpps.batch_id AND be.user_id=auth.uid()
         AND be.status='active' AND COALESCE(be.is_active,true) AND (be.expires_at IS NULL OR be.expires_at>now())
     ))
     OR (batch_id IS NULL AND institution_id IS NOT NULL AND EXISTS (
       SELECT 1 FROM public.batch_enrollments be JOIN public.batches b ON b.id=be.batch_id
       WHERE b.institution_id=dpps.institution_id AND be.user_id=auth.uid() AND be.status='active'
         AND COALESCE(be.is_active,true) AND (be.expires_at IS NULL OR be.expires_at>now())
     ))
   )
 )
);
DROP POLICY IF EXISTS "dppq_released_entitlement" ON public.dpp_questions;
CREATE POLICY "dppq_released_entitlement" ON public.dpp_questions AS RESTRICTIVE FOR SELECT TO authenticated
 USING (EXISTS (SELECT 1 FROM public.dpps d WHERE d.id=dpp_questions.dpp_id));
DROP POLICY IF EXISTS "dppa_entitlement" ON public.dpp_attempts;
CREATE POLICY "dppa_entitlement" ON public.dpp_attempts AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (
 user_id=auth.uid() AND EXISTS (SELECT 1 FROM public.dpps d WHERE d.id=dpp_attempts.dpp_id AND d.is_published IS TRUE
 AND (d.publish_date IS NULL OR d.publish_date<=CURRENT_DATE))
);
DROP POLICY IF EXISTS "dppa_update" ON public.dpp_attempts;
-- Practice answers are intentionally reviewable by entitled students. These are not secure exams.
-- Server-derived scores, rather than caller-supplied values, are stored.
CREATE OR REPLACE FUNCTION public.grade_dpp_attempt() RETURNS trigger
 LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $
DECLARE q record; a jsonb; key_text text; answer_text text; valid boolean; total integer:=0; points integer:=0; n integer:=0;
BEGIN
 IF jsonb_typeof(NEW.answers) IS DISTINCT FROM 'object' OR length(NEW.answers::text)>250000 THEN
   RAISE EXCEPTION 'Invalid practice answers' USING ERRCODE='22023';
 END IF;
 FOR q IN SELECT id,question_type,correct_answer,marks,negative_marks FROM public.dpp_questions WHERE dpp_id=NEW.dpp_id LOOP
   n:=n+1; total:=total+COALESCE(q.marks,4);
   a:=NEW.answers->q.id::text;
   IF a IS NULL OR a='null'::jsonb OR a='[]'::jsonb OR (jsonb_typeof(a)='string' AND btrim(a#>>'{}')='') THEN CONTINUE; END IF;
   key_text:=btrim(q.correct_answer#>>'{}'); answer_text:=btrim(a#>>'{}');valid:=false;
   IF q.question_type='integer' THEN
     IF jsonb_typeof(a) IN ('string','number') AND jsonb_typeof(q.correct_answer) IN ('string','number')
       AND length(key_text)<=64 AND length(answer_text)<=64
       AND key_text ~ '^[+-]?([0-9]+(\.[0-9]*)?|\.[0-9]+)([eE][+-]?[0-9]{1,3})?
SELECT set_config('request.jwt.claim.sub',(SELECT id::text FROM auth.users WHERE NOT public.is_staff(id) LIMIT 1),true);
SELECT set_config('request.jwt.claim.role','authenticated',true);
INSERT INTO public.dpps(id,title,subject,is_published,access_type,publish_date,is_timed) VALUES
('4b62cd20-a975-4995-a5ae-1c5de654fa01','Rollback practice A','Physics',true,'public',CURRENT_DATE,false),
('4b62cd20-a975-4995-a5ae-1c5de654fa02','Rollback practice B','Physics',true,'public',CURRENT_DATE+1,false),
('4b62cd20-a975-4995-a5ae-1c5de654fa03','Rollback practice C','Physics',false,'public',CURRENT_DATE,false);
INSERT INTO public.dpp_questions(id,dpp_id,question_type,question_text,correct_answer,marks,negative_marks) VALUES
('4b62cd20-a975-4995-a5ae-1c5de654fa11','4b62cd20-a975-4995-a5ae-1c5de654fa01','single_choice','rollback','"A"',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa12','4b62cd20-a975-4995-a5ae-1c5de654fa01','integer','rollback','"12"',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa13','4b62cd20-a975-4995-a5ae-1c5de654fa01','multi_choice','rollback','["A","B"]',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa21','4b62cd20-a975-4995-a5ae-1c5de654fa02','single_choice','rollback','"A"',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa31','4b62cd20-a975-4995-a5ae-1c5de654fa03','single_choice','rollback','"A"',4,1);
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.dpp_questions WHERE dpp_id='4b62cd20-a975-4995-a5ae-1c5de654fa01')<>3 THEN RAISE EXCEPTION 'Public practice inaccessible'; END IF;
 IF EXISTS(SELECT 1 FROM public.dpp_questions WHERE dpp_id IN ('4b62cd20-a975-4995-a5ae-1c5de654fa02','4b62cd20-a975-4995-a5ae-1c5de654fa03')) THEN RAISE EXCEPTION 'Unreleased content visible'; END IF;
 INSERT INTO public.dpp_attempts(id,dpp_id,user_id,answers,score,total_marks) VALUES('4b62cd20-a975-4995-a5ae-1c5de654fa41','4b62cd20-a975-4995-a5ae-1c5de654fa01',auth.uid(),'{"4b62cd20-a975-4995-a5ae-1c5de654fa11":"A","4b62cd20-a975-4995-a5ae-1c5de654fa12":"12junk","4b62cd20-a975-4995-a5ae-1c5de654fa13":["B","A"]}',999,999);
 IF NOT EXISTS(SELECT 1 FROM public.dpp_attempts WHERE id='4b62cd20-a975-4995-a5ae-1c5de654fa41' AND score=7 AND total_marks=12) THEN RAISE EXCEPTION 'Server score mismatch'; END IF;
 UPDATE public.dpp_attempts SET score=999 WHERE id='4b62cd20-a975-4995-a5ae-1c5de654fa41';
 IF EXISTS(SELECT 1 FROM public.dpp_attempts WHERE id='4b62cd20-a975-4995-a5ae-1c5de654fa41' AND score=999) THEN RAISE EXCEPTION 'Score tampering accepted'; END IF;
END $$;
RESET ROLE;
SELECT 'passed: DPP release guards and server scoring, malformed numerical and tampering rejection' AS smoke_test;
ROLLBACK;
       AND answer_text ~ '^[+-]?([0-9]+(\.[0-9]*)?|\.[0-9]+)([eE][+-]?[0-9]{1,3})?
SELECT set_config('request.jwt.claim.sub',(SELECT id::text FROM auth.users WHERE NOT public.is_staff(id) LIMIT 1),true);
SELECT set_config('request.jwt.claim.role','authenticated',true);
INSERT INTO public.dpps(id,title,subject,is_published,access_type,publish_date,is_timed) VALUES
('4b62cd20-a975-4995-a5ae-1c5de654fa01','Rollback practice A','Physics',true,'public',CURRENT_DATE,false),
('4b62cd20-a975-4995-a5ae-1c5de654fa02','Rollback practice B','Physics',true,'public',CURRENT_DATE+1,false),
('4b62cd20-a975-4995-a5ae-1c5de654fa03','Rollback practice C','Physics',false,'public',CURRENT_DATE,false);
INSERT INTO public.dpp_questions(id,dpp_id,question_type,question_text,correct_answer,marks,negative_marks) VALUES
('4b62cd20-a975-4995-a5ae-1c5de654fa11','4b62cd20-a975-4995-a5ae-1c5de654fa01','single_choice','rollback','"A"',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa12','4b62cd20-a975-4995-a5ae-1c5de654fa01','integer','rollback','"12"',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa13','4b62cd20-a975-4995-a5ae-1c5de654fa01','multi_choice','rollback','["A","B"]',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa21','4b62cd20-a975-4995-a5ae-1c5de654fa02','single_choice','rollback','"A"',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa31','4b62cd20-a975-4995-a5ae-1c5de654fa03','single_choice','rollback','"A"',4,1);
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.dpp_questions WHERE dpp_id='4b62cd20-a975-4995-a5ae-1c5de654fa01')<>3 THEN RAISE EXCEPTION 'Public practice inaccessible'; END IF;
 IF EXISTS(SELECT 1 FROM public.dpp_questions WHERE dpp_id IN ('4b62cd20-a975-4995-a5ae-1c5de654fa02','4b62cd20-a975-4995-a5ae-1c5de654fa03')) THEN RAISE EXCEPTION 'Unreleased content visible'; END IF;
 INSERT INTO public.dpp_attempts(id,dpp_id,user_id,answers,score,total_marks) VALUES('4b62cd20-a975-4995-a5ae-1c5de654fa41','4b62cd20-a975-4995-a5ae-1c5de654fa01',auth.uid(),'{"4b62cd20-a975-4995-a5ae-1c5de654fa11":"A","4b62cd20-a975-4995-a5ae-1c5de654fa12":"12junk","4b62cd20-a975-4995-a5ae-1c5de654fa13":["B","A"]}',999,999);
 IF NOT EXISTS(SELECT 1 FROM public.dpp_attempts WHERE id='4b62cd20-a975-4995-a5ae-1c5de654fa41' AND score=7 AND total_marks=12) THEN RAISE EXCEPTION 'Server score mismatch'; END IF;
 UPDATE public.dpp_attempts SET score=999 WHERE id='4b62cd20-a975-4995-a5ae-1c5de654fa41';
 IF EXISTS(SELECT 1 FROM public.dpp_attempts WHERE id='4b62cd20-a975-4995-a5ae-1c5de654fa41' AND score=999) THEN RAISE EXCEPTION 'Score tampering accepted'; END IF;
END $$;
RESET ROLE;
SELECT 'passed: DPP release guards and server scoring, malformed numerical and tampering rejection' AS smoke_test;
ROLLBACK; THEN
       valid:=abs(key_text::numeric-answer_text::numeric)<0.01;
     END IF;
   ELSIF q.question_type IN ('multi_choice','multiple_choice','multiple_correct') THEN
     IF jsonb_typeof(a)='array' AND jsonb_typeof(q.correct_answer)='array' AND jsonb_array_length(q.correct_answer)>0 THEN
       SELECT COALESCE((SELECT array_agg(DISTINCT x ORDER BY x) FROM jsonb_array_elements_text(a) t(x)) =
         (SELECT array_agg(DISTINCT x ORDER BY x) FROM jsonb_array_elements_text(q.correct_answer) t(x)),false) INTO valid;
     END IF;
   ELSE valid:=jsonb_typeof(a) IN ('string','number') AND jsonb_typeof(q.correct_answer) IN ('string','number') AND answer_text=key_text;
   END IF;
   points:=points+CASE WHEN valid THEN COALESCE(q.marks,4) ELSE -COALESCE(q.negative_marks,1) END;
 END LOOP;
 IF n=0 OR total<=0 THEN RAISE EXCEPTION 'No accessible practice questions' USING ERRCODE='42501'; END IF;
 NEW.score:=points; NEW.total_marks:=total; NEW.completed_at:=now();
 NEW.time_taken_seconds:=greatest(0,least(COALESCE(NEW.time_taken_seconds,0),86400));
 NEW.started_at:=NEW.completed_at-make_interval(secs=>NEW.time_taken_seconds);
 RETURN NEW;
END $;
DROP TRIGGER IF EXISTS grade_dpp_attempt ON public.dpp_attempts;
CREATE TRIGGER grade_dpp_attempt BEFORE INSERT ON public.dpp_attempts FOR EACH ROW EXECUTE FUNCTION public.grade_dpp_attempt();
REVOKE EXECUTE ON FUNCTION public.grade_dpp_attempt() FROM PUBLIC,anon,authenticated;
-- Restrict direct calls to confirmed internal counter maintenance.
REVOKE EXECUTE ON FUNCTION public.recompute_batch_current_students(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.recompute_batch_current_students(uuid) TO service_role;

SELECT set_config('request.jwt.claim.sub',(SELECT id::text FROM auth.users WHERE NOT public.is_staff(id) LIMIT 1),true);
SELECT set_config('request.jwt.claim.role','authenticated',true);
INSERT INTO public.dpps(id,title,subject,is_published,access_type,publish_date,is_timed) VALUES
('4b62cd20-a975-4995-a5ae-1c5de654fa01','Rollback practice A','Physics',true,'public',CURRENT_DATE,false),
('4b62cd20-a975-4995-a5ae-1c5de654fa02','Rollback practice B','Physics',true,'public',CURRENT_DATE+1,false),
('4b62cd20-a975-4995-a5ae-1c5de654fa03','Rollback practice C','Physics',false,'public',CURRENT_DATE,false);
INSERT INTO public.dpp_questions(id,dpp_id,question_type,question_text,correct_answer,marks,negative_marks) VALUES
('4b62cd20-a975-4995-a5ae-1c5de654fa11','4b62cd20-a975-4995-a5ae-1c5de654fa01','single_choice','rollback','"A"',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa12','4b62cd20-a975-4995-a5ae-1c5de654fa01','integer','rollback','"12"',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa13','4b62cd20-a975-4995-a5ae-1c5de654fa01','multi_choice','rollback','["A","B"]',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa21','4b62cd20-a975-4995-a5ae-1c5de654fa02','single_choice','rollback','"A"',4,1),
('4b62cd20-a975-4995-a5ae-1c5de654fa31','4b62cd20-a975-4995-a5ae-1c5de654fa03','single_choice','rollback','"A"',4,1);
SET LOCAL ROLE authenticated;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.dpp_questions WHERE dpp_id='4b62cd20-a975-4995-a5ae-1c5de654fa01')<>3 THEN RAISE EXCEPTION 'Public practice inaccessible'; END IF;
 IF EXISTS(SELECT 1 FROM public.dpp_questions WHERE dpp_id IN ('4b62cd20-a975-4995-a5ae-1c5de654fa02','4b62cd20-a975-4995-a5ae-1c5de654fa03')) THEN RAISE EXCEPTION 'Unreleased content visible'; END IF;
 INSERT INTO public.dpp_attempts(id,dpp_id,user_id,answers,score,total_marks) VALUES('4b62cd20-a975-4995-a5ae-1c5de654fa41','4b62cd20-a975-4995-a5ae-1c5de654fa01',auth.uid(),'{"4b62cd20-a975-4995-a5ae-1c5de654fa11":"A","4b62cd20-a975-4995-a5ae-1c5de654fa12":"12junk","4b62cd20-a975-4995-a5ae-1c5de654fa13":["B","A"]}',999,999);
 IF NOT EXISTS(SELECT 1 FROM public.dpp_attempts WHERE id='4b62cd20-a975-4995-a5ae-1c5de654fa41' AND score=7 AND total_marks=12) THEN RAISE EXCEPTION 'Server score mismatch'; END IF;
 UPDATE public.dpp_attempts SET score=999 WHERE id='4b62cd20-a975-4995-a5ae-1c5de654fa41';
 IF EXISTS(SELECT 1 FROM public.dpp_attempts WHERE id='4b62cd20-a975-4995-a5ae-1c5de654fa41' AND score=999) THEN RAISE EXCEPTION 'Score tampering accepted'; END IF;
END $$;
RESET ROLE;
SELECT 'passed: DPP release guards and server scoring, malformed numerical and tampering rejection' AS smoke_test;
ROLLBACK;