-- SHOMARU Phase 5: Cash on Delivery orders.
-- Saves the order, its items and the stock change in one transaction. Prices,
-- sizes and stock come from public.products, never from the browser.
-- Only the service role (the create-cod-order Edge Function) may call this.
create or replace function public.create_cod_order(
  p_idempotency_key text,
  p_customer jsonb,        -- {name, email, phone}
  p_address jsonb,         -- {address, city, state, pincode}
  p_items jsonb,           -- [{product_id, size, quantity}]
  p_expected_total integer -- total the customer saw
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_subtotal bigint;
  v_shipping integer;
  v_bad text;
begin
  -- Two requests with the same key wait for each other; the second gets the first's order.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_idempotency_key, 0));
  select * into v_order from public.orders where idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object('id', v_order.id, 'subtotal', v_order.subtotal,
      'shipping', v_order.shipping_charge, 'total', v_order.total_amount);
  end if;

  -- Slow down fake orders: at most 3 unconfirmed orders per phone in 24 hours.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('phone:' || (p_customer->>'phone'), 0));
  if (select count(*) from public.orders
      where customer_phone = p_customer->>'phone' and order_status = 'pending'
        and created_at > now() - interval '24 hours') >= 3 then
    raise exception 'TOO_MANY_ORDERS';
  end if;

  if jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_ORDER';
  end if;

  perform 1 from public.products
    where id in (select (i->>'product_id')::uuid from jsonb_array_elements(p_items) i)
    order by id for update;

  select i->>'product_id' into v_bad
    from jsonb_array_elements(p_items) i
    left join public.products p on p.id = (i->>'product_id')::uuid
    where p.id is null or not p.is_active or not ((i->>'size')::integer = any(p.available_sizes))
    limit 1;
  if found then
    raise exception 'ITEM_UNAVAILABLE' using detail = v_bad;
  end if;

  select p.name into v_bad
    from jsonb_array_elements(p_items) i
    join public.products p on p.id = (i->>'product_id')::uuid
    group by p.id, p.name, p.stock_quantity
    having sum((i->>'quantity')::integer) > p.stock_quantity
    limit 1;
  if found then
    raise exception 'OUT_OF_STOCK' using detail = v_bad;
  end if;

  select sum(p.price::bigint * (i->>'quantity')::integer) into v_subtotal
    from jsonb_array_elements(p_items) i
    join public.products p on p.id = (i->>'product_id')::uuid;
  v_shipping := case when v_subtotal >= 2999 then 0 else 99 end;

  if v_subtotal + v_shipping <> p_expected_total then
    raise exception 'TOTAL_CHANGED';
  end if;

  insert into public.orders (customer_name, customer_email, customer_phone, shipping_address,
      subtotal, shipping_charge, total_amount, payment_method, idempotency_key)
    values (p_customer->>'name', p_customer->>'email', p_customer->>'phone', p_address,
      v_subtotal, v_shipping, v_subtotal + v_shipping, 'cod', p_idempotency_key)
    returning * into v_order;

  insert into public.order_items (order_id, product_id, product_name, product_price, selected_size, quantity, subtotal)
    select v_order.id, p.id, p.name, p.price, (i->>'size')::integer, (i->>'quantity')::integer,
        p.price * (i->>'quantity')::integer
      from jsonb_array_elements(p_items) i
      join public.products p on p.id = (i->>'product_id')::uuid;

  update public.products p
    set stock_quantity = p.stock_quantity - o.quantity, updated_at = now()
    from (select product_id, sum(quantity)::integer as quantity
          from public.order_items where order_id = v_order.id group by product_id) o
    where p.id = o.product_id;

  return jsonb_build_object('id', v_order.id, 'subtotal', v_order.subtotal,
    'shipping', v_order.shipping_charge, 'total', v_order.total_amount);
end;
$$;

revoke all on function public.create_cod_order(text, jsonb, jsonb, jsonb, integer) from public, anon, authenticated;
grant execute on function public.create_cod_order(text, jsonb, jsonb, jsonb, integer) to service_role;
