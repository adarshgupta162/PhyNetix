DROP POLICY IF EXISTS "payments_insert_own" ON public.payments;
DROP POLICY IF EXISTS "Users can create own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can create own attempts" ON public.test_attempts;
CREATE OR REPLACE FUNCTION public.guard_student_attempt_update() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $$
BEGIN
  IF current_user IN ('authenticated','anon') AND NOT COALESCE(public.has_role(auth.uid(),'admin'::public.app_role),false) THEN
    IF OLD.user_id IS DISTINCT FROM auth.uid() OR OLD.completed_at IS NOT NULL OR
       (to_jsonb(NEW) - ARRAY['answers','time_per_question','fullscreen_exit_count']) IS DISTINCT FROM (to_jsonb(OLD) - ARRAY['answers','time_per_question','fullscreen_exit_count']) THEN
      RAISE EXCEPTION 'Only active attempt progress can be changed by a student' USING ERRCODE='42501';
    END IF;
    IF COALESCE(NEW.fullscreen_exit_count,0) < COALESCE(OLD.fullscreen_exit_count,0) THEN
      RAISE EXCEPTION 'Fullscreen exit count cannot decrease' USING ERRCODE='42501';
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS guard_student_attempt_update ON public.test_attempts;
CREATE TRIGGER guard_student_attempt_update BEFORE UPDATE ON public.test_attempts FOR EACH ROW EXECUTE FUNCTION public.guard_student_attempt_update();
DROP POLICY IF EXISTS "released_section_questions_only" ON public.test_section_questions;
CREATE POLICY "released_section_questions_only" ON public.test_section_questions AS RESTRICTIVE FOR SELECT TO authenticated USING (
  public.has_role(auth.uid(),'admin'::public.app_role)
  OR EXISTS (SELECT 1 FROM public.tests t WHERE t.id=test_section_questions.test_id AND t.institution_id IS NOT NULL AND public.is_institution_staff(t.institution_id))
  OR EXISTS (SELECT 1 FROM public.test_attempts a WHERE a.test_id=test_section_questions.test_id AND a.user_id=auth.uid() AND a.completed_at IS NOT NULL AND ((a.result_available_at IS NOT NULL AND a.result_available_at<=now()) OR (a.result_available_at IS NULL AND NOT COALESCE(a.awaiting_result,false))))
);