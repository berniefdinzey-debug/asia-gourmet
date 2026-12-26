create or replace function public.capture_restaurant_audit()
returns trigger language plpgsql as $$
declare
 row_data jsonb; old_data jsonb; record_id_value text; module_value text;
 actor_id_value bigint; actor_name_value text; actor_role_value text;
 after_details jsonb; before_details jsonb;
begin
 if TG_OP='DELETE' then row_data:=to_jsonb(OLD); else row_data:=to_jsonb(NEW); end if;
 if TG_OP<>'INSERT' then old_data:=to_jsonb(OLD); end if;
 if TG_TABLE_NAME='app_records' then
  module_value:=coalesce(row_data->>'module',old_data->>'module','app_records');
  if module_value not in ('Carta y precios','Menu','Menú','Cuentas bancarias','Electronic invoicing settings') then
   if TG_OP='DELETE' then return OLD; else return NEW; end if;
  end if;
  record_id_value:=coalesce(row_data->>'record_key',old_data->>'record_key');
 else
  module_value:=case when TG_TABLE_NAME='app_sessions' then 'Sesiones' when TG_TABLE_NAME='sales_order_events' then 'Eventos de órdenes' else TG_TABLE_NAME end;
  record_id_value:=coalesce(row_data->>'id',old_data->>'id',row_data->>'order_number',old_data->>'order_number');
 end if;
 if coalesce(row_data->>'updated_by',old_data->>'updated_by','') ~ '^[0-9]+$' then actor_id_value:=(coalesce(row_data->>'updated_by',old_data->>'updated_by'))::bigint;
 elsif coalesce(row_data->>'created_by',old_data->>'created_by','') ~ '^[0-9]+$' then actor_id_value:=(coalesce(row_data->>'created_by',old_data->>'created_by'))::bigint;
 elsif coalesce(row_data->>'actor_user_id',old_data->>'actor_user_id','') ~ '^[0-9]+$' then actor_id_value:=(coalesce(row_data->>'actor_user_id',old_data->>'actor_user_id'))::bigint;
 elsif coalesce(row_data->>'user_id',old_data->>'user_id','') ~ '^[0-9]+$' then actor_id_value:=(coalesce(row_data->>'user_id',old_data->>'user_id'))::bigint;
 elsif coalesce(row_data->>'server_user_id',old_data->>'server_user_id','') ~ '^[0-9]+$' then actor_id_value:=(coalesce(row_data->>'server_user_id',old_data->>'server_user_id'))::bigint;
 end if;
 if actor_id_value is not null then select coalesce(display_name,username),role into actor_name_value,actor_role_value from public.app_users where id=actor_id_value; end if;
 if TG_TABLE_NAME='sales_orders' then
  after_details:=jsonb_build_object('order_number',row_data->'order_number','status',row_data->'status','payment_status',row_data->'payment_status','total',row_data->'total','service_type',row_data->'service_type','table_number',row_data->'table_number');
  before_details:=jsonb_build_object('order_number',old_data->'order_number','status',old_data->'status','payment_status',old_data->'payment_status','total',old_data->'total','service_type',old_data->'service_type','table_number',old_data->'table_number');
 elsif TG_TABLE_NAME='sales_payments' then
  after_details:=jsonb_build_object('sales_order_id',row_data->'sales_order_id','amount',row_data->'amount','payment_method',row_data->'payment_method','reference',row_data->'reference');
  before_details:=jsonb_build_object('sales_order_id',old_data->'sales_order_id','amount',old_data->'amount','payment_method',old_data->'payment_method','reference',old_data->'reference');
 elsif TG_TABLE_NAME='inventory_items' then
  after_details:=jsonb_build_object('name',row_data->'name','current_stock',row_data->'current_stock','purchase_price',row_data->'purchase_price','sale_price',row_data->'sale_price','active',row_data->'active');
  before_details:=jsonb_build_object('name',old_data->'name','current_stock',old_data->'current_stock','purchase_price',old_data->'purchase_price','sale_price',old_data->'sale_price','active',old_data->'active');
 elsif TG_TABLE_NAME='stock_movements' then
  after_details:=jsonb_build_object('inventory_item_id',row_data->'inventory_item_id','movement_type',row_data->'movement_type','quantity',row_data->'quantity','movement_reason',row_data->'movement_reason');
  before_details:=jsonb_build_object('inventory_item_id',old_data->'inventory_item_id','movement_type',old_data->'movement_type','quantity',old_data->'quantity','movement_reason',old_data->'movement_reason');
 elsif TG_TABLE_NAME='takeaway_menu_catalog' then
  after_details:=jsonb_build_object('catalog_id',row_data->'id','updated_by',row_data->'updated_by','item_count',jsonb_array_length(coalesce(row_data->'items','[]'::jsonb)));
  before_details:=jsonb_build_object('catalog_id',old_data->'id','updated_by',old_data->'updated_by','item_count',jsonb_array_length(coalesce(old_data->'items','[]'::jsonb)));
 elsif TG_TABLE_NAME='app_sessions' then
  after_details:=jsonb_build_object('user_id',row_data->'user_id','expires_at',row_data->'expires_at');
  before_details:=jsonb_build_object('user_id',old_data->'user_id','expires_at',old_data->'expires_at');
 elsif TG_TABLE_NAME='sales_order_events' then
  after_details:=jsonb_build_object('sales_order_id',row_data->'sales_order_id','event_type',row_data->'event_type','details',row_data->'details');
  before_details:=jsonb_build_object('sales_order_id',old_data->'sales_order_id','event_type',old_data->'event_type','details',old_data->'details');
 else
  after_details:=jsonb_build_object('record_key',row_data->'record_key','module',row_data->'module','payload',row_data->'payload');
  before_details:=jsonb_build_object('record_key',old_data->'record_key','module',old_data->'module','payload',old_data->'payload');
 end if;
 insert into public.restaurant_audit_log(actor_user_id,actor_name,actor_role,action,module,record_type,record_id,details)
 values(actor_id_value,coalesce(actor_name_value,'Sistema / API'),actor_role_value,TG_OP,module_value,TG_TABLE_NAME,record_id_value,
 jsonb_build_object('after',case when TG_OP='DELETE' then null else after_details end,'before',case when TG_OP='INSERT' then null else before_details end));
 if TG_TABLE_NAME='sales_orders' and TG_OP='UPDATE' and row_data->>'status'='CANCELLED' and old_data->>'status'<>'CANCELLED' then
  insert into public.restaurant_audit_log(actor_user_id,actor_name,actor_role,action,module,record_type,record_id,details) values(actor_id_value,coalesce(actor_name_value,'Sistema / API'),actor_role_value,'ALERT_ORDER_CANCELLED','Alertas de seguridad','sales_orders',record_id_value,after_details);
 end if;
 if TG_TABLE_NAME='sales_payments' and TG_OP='DELETE' then
  insert into public.restaurant_audit_log(actor_user_id,actor_name,actor_role,action,module,record_type,record_id,details) values(actor_id_value,coalesce(actor_name_value,'Sistema / API'),actor_role_value,'ALERT_PAYMENT_DELETED','Alertas de seguridad','sales_payments',record_id_value,before_details);
 end if;
 if TG_OP='DELETE' then return OLD; else return NEW; end if;
end; $$;
drop trigger if exists audit_sales_orders on public.sales_orders;
create trigger audit_sales_orders after insert or update or delete on public.sales_orders for each row execute function public.capture_restaurant_audit();
drop trigger if exists audit_sales_payments on public.sales_payments;
create trigger audit_sales_payments after insert or update or delete on public.sales_payments for each row execute function public.capture_restaurant_audit();
drop trigger if exists audit_inventory_items on public.inventory_items;
create trigger audit_inventory_items after insert or update or delete on public.inventory_items for each row execute function public.capture_restaurant_audit();
drop trigger if exists audit_stock_movements on public.stock_movements;
create trigger audit_stock_movements after insert or update or delete on public.stock_movements for each row execute function public.capture_restaurant_audit();
drop trigger if exists audit_takeaway_menu_catalog on public.takeaway_menu_catalog;
create trigger audit_takeaway_menu_catalog after insert or update or delete on public.takeaway_menu_catalog for each row execute function public.capture_restaurant_audit();
drop trigger if exists audit_selected_app_records on public.app_records;
create trigger audit_selected_app_records after insert or update or delete on public.app_records for each row execute function public.capture_restaurant_audit();
drop trigger if exists audit_app_sessions on public.app_sessions;
create trigger audit_app_sessions after insert or delete on public.app_sessions for each row execute function public.capture_restaurant_audit();
drop trigger if exists audit_sales_order_events on public.sales_order_events;
create trigger audit_sales_order_events after insert on public.sales_order_events for each row execute function public.capture_restaurant_audit();
