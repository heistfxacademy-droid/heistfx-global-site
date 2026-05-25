
CREATE TABLE public.managed_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  broker TEXT NOT NULL,
  mt5_account TEXT NOT NULL,
  mt5_password TEXT NOT NULL,
  mt5_server TEXT NOT NULL,
  initial_deposit_usd NUMERIC NOT NULL DEFAULT 200,
  service_fee_usd NUMERIC NOT NULL DEFAULT 19,
  amount_kes NUMERIC,
  payment_method TEXT NOT NULL,
  payment_ref TEXT,
  proof_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.managed_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users insert own managed account"
ON public.managed_accounts FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users read own managed account"
ON public.managed_accounts FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "admins read all managed accounts"
ON public.managed_accounts FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "admins update all managed accounts"
ON public.managed_accounts FOR UPDATE TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER managed_accounts_touch_updated_at
BEFORE UPDATE ON public.managed_accounts
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
