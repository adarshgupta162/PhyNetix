CREATE OR REPLACE FUNCTION public.join_batch_with_code(_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE b record; inst record; uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'You must be signed in');
  END IF;

  SELECT * INTO b FROM public.batches WHERE upper(join_code) = upper(trim(_code)) LIMIT 1;
  IF b.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid joining code');
  END IF;
  IF b.institution_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'This course uses standard enrollment');
  END IF;
  IF b.enrollment_deadline IS NOT NULL AND b.enrollment_deadline < now() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Enrollment has closed');
  END IF;
  IF NOT COALESCE(b.is_active, true) THEN
    RETURN jsonb_build_object('success', false, 'error', 'This batch is no longer active');
  END IF;

  IF b.institution_id IS NOT NULL THEN
    SELECT * INTO inst FROM public.institutions WHERE id = b.institution_id;
    IF inst.id IS NULL OR inst.status <> 'active' THEN
      RETURN jsonb_build_object('success', false, 'error', 'This institute is not active');
    END IF;
  END IF;

  IF EXISTS (SELECT 1 FROM public.batch_enrollments WHERE batch_id = b.id AND user_id = uid AND status = 'active' AND COALESCE(is_active,true) AND (expires_at IS NULL OR expires_at>now())) THEN
    RETURN jsonb_build_object('success', false, 'error', 'You have already joined this batch', 'batch_id', b.id);
  END IF;

  INSERT INTO public.batch_enrollments (user_id, batch_id, status, enrollment_type, payment_status, is_active)
  VALUES (uid, b.id, 'active', 'code', 'free', true)
  ON CONFLICT (user_id, batch_id) DO UPDATE
    SET status = 'active', is_active = true, enrollment_type = 'code', expires_at = NULL, updated_at = now();

  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, institution_id, new_value)
  VALUES (uid, 'student_joined_batch', 'batch', b.id, b.institution_id, jsonb_build_object('via', 'code'));

  RETURN jsonb_build_object('success', true, 'batch_id', b.id, 'batch_name', b.name,
                            'institution_name', COALESCE(inst.name, 'PhyNetix'));
END $function$
;
REVOKE EXECUTE ON FUNCTION public.join_batch_with_code(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.join_batch_with_code(text) TO authenticated,service_role;
REVOKE EXECUTE ON FUNCTION public.preview_batch_code(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.preview_batch_code(text) TO authenticated,service_role;
