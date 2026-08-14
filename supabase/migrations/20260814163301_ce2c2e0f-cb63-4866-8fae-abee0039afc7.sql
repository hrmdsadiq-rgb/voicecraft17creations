ALTER TABLE public.payment_requests
  ADD COLUMN IF NOT EXISTS plan_duration text NOT NULL DEFAULT 'monthly'
  CONSTRAINT payment_requests_plan_duration_check CHECK (plan_duration IN ('monthly', 'yearly'));

ALTER TABLE public.payment_requests
  ALTER COLUMN amount SET DEFAULT 1500;

CREATE OR REPLACE FUNCTION public.grant_access_on_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  interval_to_add interval;
BEGIN
  IF NEW.status = 'approved' AND COALESCE(OLD.status, '') <> 'approved' THEN
    IF NEW.plan_duration = 'yearly' THEN
      interval_to_add := interval '1 year';
    ELSE
      interval_to_add := interval '1 month';
    END IF;

    INSERT INTO public.subscriptions (user_id, active_until)
    VALUES (NEW.user_id, now() + interval_to_add)
    ON CONFLICT (user_id) DO UPDATE
      SET active_until = GREATEST(COALESCE(public.subscriptions.active_until, now()), now()) + interval_to_add,
          updated_at = now();
    NEW.reviewed_at = now();
  END IF;
  RETURN NEW;
END;
$$;