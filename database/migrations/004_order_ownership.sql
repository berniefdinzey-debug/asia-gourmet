ALTER TABLE public.sales_orders
  ADD COLUMN IF NOT EXISTS created_by BIGINT REFERENCES public.app_users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_sales_orders_created_by_date
  ON public.sales_orders (created_by, created_at DESC);
