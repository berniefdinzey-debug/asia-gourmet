-- Explicit demo-data markers keep sample activity out of real financial totals.
ALTER TABLE public.sales_orders
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.sales_payments
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.inventory_items
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.stock_movements
  ADD COLUMN IF NOT EXISTS is_demo BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_sales_orders_demo_created
  ON public.sales_orders (is_demo, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sales_payments_demo_created
  ON public.sales_payments (is_demo, created_at DESC);
