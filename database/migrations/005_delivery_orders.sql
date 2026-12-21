ALTER TABLE public.sales_orders
  ADD COLUMN IF NOT EXISTS service_type TEXT NOT NULL DEFAULT 'SALON',
  ADD COLUMN IF NOT EXISTS delivery_address TEXT,
  ADD COLUMN IF NOT EXISTS delivery_status TEXT NOT NULL DEFAULT 'NONE';
ALTER TABLE public.sales_orders
  DROP CONSTRAINT IF EXISTS sales_orders_service_type_check;
ALTER TABLE public.sales_orders
  ADD CONSTRAINT sales_orders_service_type_check
  CHECK (service_type IN ('SALON','TAKEAWAY','DELIVERY'));
ALTER TABLE public.sales_orders
  DROP CONSTRAINT IF EXISTS sales_orders_delivery_status_check;
ALTER TABLE public.sales_orders
  ADD CONSTRAINT sales_orders_delivery_status_check
  CHECK (delivery_status IN ('NONE','PENDING','IN_ROUTE','DELIVERED'));
CREATE INDEX IF NOT EXISTS idx_sales_orders_delivery
  ON public.sales_orders (service_type, delivery_status, created_at DESC);
