create or replace function public.place_order(p_restaurant uuid, p_items jsonb, p_split uuid[] default '{}', p_buddy uuid default null, p_tip numeric default 0)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me public.students := public._student();
  r public.restaurants := public._open_restaurant(p_restaurant);
  buddy public.order_invites;
  inv public.order_invites;
  lines jsonb; n_lines int; total numeric(10,2); tip numeric(8,2) := round(coalesce(p_tip, 0), 2);
  splits uuid[] := coalesce(p_split, '{}'); names text[] := '{}'; payers uuid[];
  grand numeric(10,2); friend_share numeric(10,2); my_share numeric(10,2); oid uuid;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 100 then
    raise exception 'Your basket is empty';
  end if;
  select jsonb_agg(jsonb_build_object('name', m.name, 'qty', q.qty, 'price', m.price) order by m.name), count(*), sum(m.price * q.qty)
    into lines, n_lines, total
  from (select (e->>'id')::uuid as id, (e->>'qty')::int as qty from jsonb_array_elements(p_items) e) q
  join public.menu_items m on m.id = q.id and m.restaurant_id = r.id and m.available
  where q.qty between 1 and 50;
  if n_lines <> jsonb_array_length(p_items) then raise exception 'Some items are no longer available'; end if;

  if tip < 0 or tip > 100 then raise exception 'Enter a valid tip'; end if;
  if p_buddy is not null then
    select * into buddy from public.order_invites where id = p_buddy and sender_id = me.id and restaurant_id = r.id
      and kind = 'buddy' and status = 'accepted' and created_at > now() - interval '2 hours' for update;
    if buddy.id is null then raise exception 'Your buddy request is no longer valid'; end if;
  elsif tip > 0 then raise exception 'A tip needs a buddy';
  end if;

  -- Lock every split authorization before checking it. A concurrent checkout then
  -- sees its committed 'used' status instead of reusing the earlier acceptance.
  perform 1 from public.order_invites where id = any(splits) order by id for update;

  if (select count(distinct i.recipient_id) from public.order_invites i where i.id = any(splits) and i.sender_id = me.id
        and i.restaurant_id = r.id and i.kind = 'split' and i.status = 'accepted' and i.created_at > now() - interval '2 hours')
     <> cardinality(splits) then
    raise exception 'Every friend in the split must accept first';
  end if;

  grand := total + tip;
  friend_share := trunc(grand / (cardinality(splits) + 1), 2);
  my_share := grand - friend_share * cardinality(splits);

  select array_agg(x order by x) into payers from (
    select me.id as x union select recipient_id from public.order_invites where id = any(splits)) q;
  perform public._lock(x) from unnest(payers) x;

  if public._balance(me.id, r.id) < my_share then raise exception 'Not enough credit at %', r.name; end if;
  for inv in select * from public.order_invites where id = any(splits) order by id for update loop
    if inv.status <> 'accepted' or inv.sender_id <> me.id or inv.restaurant_id <> r.id
       or inv.kind <> 'split' or inv.created_at <= now() - interval '2 hours' then
      raise exception 'Every friend in the split must accept first';
    end if;
    if friend_share > inv.amount then raise exception 'The bill changed: ask % to accept the new share', inv.recipient_name; end if;
    if public._balance(inv.recipient_id, r.id) < friend_share then raise exception '% does not have enough credit here', inv.recipient_name; end if;
    names := names || inv.recipient_name;
  end loop;

  insert into public.orders (restaurant_id, student_id, student_name, items, total, split_with, tip, buddy_id, buddy_name, buddy_code)
  values (r.id, me.id, me.full_name, lines, total, names, tip, buddy.recipient_id, buddy.recipient_name, buddy.verification_code)
  returning id into oid;

  insert into public.ledger (student_id, restaurant_id, kind, amount, description, order_id)
  values (me.id, r.id, 'order', -my_share,
    (select string_agg((e->>'qty') || '× ' || (e->>'name'), ', ') from jsonb_array_elements(lines) e), oid);
  insert into public.ledger (student_id, restaurant_id, kind, amount, description, order_id)
  select recipient_id, r.id, 'order', -friend_share, 'Split bill with ' || me.full_name, oid
  from public.order_invites where id = any(splits) and friend_share > 0;

  update public.order_invites set status = 'used' where id = any(splits) or id = p_buddy;
  return jsonb_build_object('order_id', oid, 'total', grand, 'your_share', my_share, 'buddy_code', buddy.verification_code);
end $$;

