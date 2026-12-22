-- Distinguish the waiter's pickup from the order being delivered to the customer.
ALTER TABLE public.sales_orders
  ADD COLUMN IF NOT EXISTS picked_up_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS picked_up_by BIGINT REFERENCES public.app_users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_sales_orders_kitchen_pickup
  ON public.sales_orders (status, picked_up_at, created_at DESC);
