alter table public.stock_movements
  add column if not exists source_quantity numeric(14,3),
  add column if not exists recorded_by_name text;

create or replace function public.apply_inventory_movement(
  p_item_id bigint,
  p_movement_type text,
  p_quantity numeric,
  p_unit_cost numeric default 0,
  p_reference text default null,
  p_notes text default null,
  p_recorded_by bigint default null,
  p_is_demo boolean default true,
  p_source_unit text default null,
  p_conversion_factor numeric default 1,
  p_reason text default null,
  p_responsible text default null
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_item public.inventory_items%rowtype;
  v_base_qty numeric(14,3);
  v_base_cost numeric(12,2);
  v_new_stock numeric(14,3);
  v_movement_id bigint;
  v_damage_id bigint;
begin
  if p_movement_type not in ('PURCHASE','SALE','LOSS','ADJUSTMENT_IN','ADJUSTMENT_OUT') then raise exception 'Tipo de movimiento inválido.'; end if;
  if p_quantity is null or p_quantity <= 0 or p_conversion_factor is null or p_conversion_factor <= 0 then raise exception 'Cantidad o conversión inválida.'; end if;
  if coalesce(p_unit_cost,0) < 0 then raise exception 'Costo inválido.'; end if;
  select * into v_item from public.inventory_items where id = p_item_id and is_demo = p_is_demo and active = true and deleted_at is null for update;
  if not found then raise exception 'Mercancía no encontrada o inactiva.'; end if;
  v_base_qty := round(p_quantity * p_conversion_factor, 3);
  v_base_cost := round(coalesce(p_unit_cost,0) / p_conversion_factor, 2);
  if p_movement_type in ('PURCHASE','ADJUSTMENT_IN') then v_new_stock := v_item.current_stock + v_base_qty;
  else v_new_stock := v_item.current_stock - v_base_qty; if v_new_stock < 0 then raise exception 'Existencia insuficiente para realizar la salida.'; end if; end if;
  update public.inventory_items set current_stock = v_new_stock, updated_at = now(), updated_by = p_recorded_by where id = p_item_id;
  insert into public.stock_movements(inventory_item_id,movement_type,quantity,source_quantity,unit_cost,reference,notes,recorded_by,recorded_by_name,is_demo,source_unit,conversion_factor,movement_reason)
  values(p_item_id,p_movement_type,v_base_qty,p_quantity,v_base_cost,p_reference,p_notes,coalesce(p_recorded_by::text,'Sistema'),p_responsible,p_is_demo,p_source_unit,p_conversion_factor,p_reason)
  returning id into v_movement_id;
  if p_movement_type = 'LOSS' then
    insert into public.inventory_damaged_goods(inventory_item_id,quantity,unit,base_quantity,reason,responsible,unit_cost,total_cost,notes,recorded_by,is_demo)
    values(p_item_id,p_quantity,coalesce(p_source_unit,v_item.unit),v_base_qty,coalesce(nullif(p_reason,''),'Mercancía dañada'),p_responsible,v_base_cost,round(v_base_qty*v_base_cost,2),p_notes,p_recorded_by,p_is_demo)
    returning id into v_damage_id;
  end if;
  return jsonb_build_object('movement_id',v_movement_id,'damage_id',v_damage_id,'current_stock',v_new_stock,'base_quantity',v_base_qty,'base_unit_cost',v_base_cost);
end;
$$;
revoke all on function public.apply_inventory_movement(bigint,text,numeric,numeric,text,text,bigint,boolean,text,numeric,text,text) from public, anon, authenticated;
grant execute on function public.apply_inventory_movement(bigint,text,numeric,numeric,text,text,bigint,boolean,text,numeric,text,text) to service_role;