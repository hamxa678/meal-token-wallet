-- Restaurants may cancel an active order; every payer receives their exact credit back.
alter table public.orders drop constraint orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('new', 'preparing', 'ready', 'completed', 'cancelled'));

alter table public.ledger drop constraint ledger_kind_check;
alter table public.ledger add constraint ledger_kind_check
  check (kind in ('token_credit', 'order', 'order_refund', 'gift_sent', 'gift_received', 'tip_received'));

create function public.cancel_order(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := public._paid_restaurant_id();
  o public.orders;
  refunded integer;
begin
  select * into o from public.orders where id = p_id and restaurant_id = me for update;
  if o.id is null then raise exception 'Order not found'; end if;
  if o.status not in ('new', 'preparing', 'ready') then
    raise exception 'Only active orders can be cancelled';
  end if;
  if exists (select 1 from public.ledger l where l.order_id = o.id and l.kind = 'tip_received') then
    raise exception 'This order has already been handed over';
  end if;

  perform public._lock(x) from (
    select distinct l.student_id as x from public.ledger l
    where l.order_id = o.id and l.kind = 'order' order by l.student_id
  ) q;

  insert into public.ledger (student_id, restaurant_id, kind, amount, description, order_id)
  select l.student_id, o.restaurant_id, 'order_refund', -l.amount,
    'Order cancelled by restaurant — credit refunded', o.id
  from public.ledger l
  where l.order_id = o.id and l.kind = 'order' and l.amount < 0;
  get diagnostics refunded = row_count;
  if refunded = 0 then raise exception 'Order payment entries not found'; end if;

  update public.orders set status = 'cancelled' where id = o.id;
end $$;
revoke execute on function public.cancel_order(uuid) from public, anon;
grant execute on function public.cancel_order(uuid) to authenticated, service_role;

create or replace function public.advance_order(p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare me uuid := public._restaurant_id(); o public.orders; step text;
begin
  select * into o from public.orders where id = p_id and restaurant_id = me for update;
  if o.id is null then raise exception 'Order not found'; end if;
  if o.status = 'cancelled' then raise exception 'This order has been cancelled'; end if;
  step := case o.status when 'new' then 'preparing' when 'preparing' then 'ready' when 'ready' then 'completed' end;
  if step is null then raise exception 'This order is already completed'; end if;
  update public.orders set status = step, buddy_verified = buddy_verified or (step = 'completed' and buddy_id is not null) where id = p_id;
  if step = 'completed' and o.buddy_id is not null and o.tip > 0 then
    insert into public.ledger (student_id, restaurant_id, kind, amount, description, order_id)
    values (o.buddy_id, me, 'tip_received', o.tip, 'Delivery tip from ' || o.student_name, o.id);
  end if;
  return step;
end $$;

-- Refunds reduce net spending; cancelled orders are not active work or revenue.
create or replace view public.restaurant_students with (security_invoker = true) as
  with pairs as (
    select student_id, restaurant_id from public.card_placements
    union select student_id, restaurant_id from public.ledger
    union select student_id, restaurant_id from public.redemptions
  )
  select p.restaurant_id, s.id as student_id, s.full_name, s.student_code, s.university, s.course, s.email,
    coalesce(c.active, false) as card_active, c.deposited_at,
    exists (select 1 from public.card_requests q where q.student_id = s.id and q.from_restaurant_id = p.restaurant_id and q.status = 'pending') as pending_swap,
    coalesce((select sum(l.amount) from public.ledger l where l.student_id = s.id and l.restaurant_id = p.restaurant_id), 0) as balance,
    coalesce((select -sum(l.amount) from public.ledger l where l.student_id = s.id and l.restaurant_id = p.restaurant_id and l.kind in ('order', 'order_refund')), 0) as total_spent,
    (select count(*) from public.redemptions t where t.student_id = s.id and t.restaurant_id = p.restaurant_id and t.status = 'success') as tokens_redeemed,
    (select count(*) from public.orders o where o.student_id = s.id and o.restaurant_id = p.restaurant_id) as total_orders,
    greatest(
      (select max(l.created_at) from public.ledger l where l.student_id = s.id and l.restaurant_id = p.restaurant_id),
      (select max(t.created_at) from public.redemptions t where t.student_id = s.id and t.restaurant_id = p.restaurant_id)
    ) as last_visit
  from pairs p
  join public.students s on s.id = p.student_id
  left join public.card_placements c on c.student_id = s.id and c.restaurant_id = p.restaurant_id;

create or replace view public.admin_restaurant_stats with (security_invoker = true) as
  select r.id as restaurant_id,
    (select count(*) from public.card_placements c where c.restaurant_id = r.id and c.active) as total_students,
    coalesce((select sum(o.total) from public.orders o where o.restaurant_id = r.id and o.status <> 'cancelled'), 0) as total_revenue
  from public.restaurants r;

create or replace view public.admin_student_stats with (security_invoker = true) as
  select s.id as student_id,
    coalesce((select -sum(l.amount) from public.ledger l where l.student_id = s.id and l.kind in ('order', 'order_refund')), 0) as total_spent,
    (select string_agg(r.name, ', ') from public.card_placements c join public.restaurants r on r.id = c.restaurant_id
      where c.student_id = s.id and c.active) as current_restaurants
  from public.students s;

create or replace view public.restaurant_summary with (security_invoker = true) as
select r.id as restaurant_id,
  coalesce((select sum(l.amount) from public.ledger l where l.restaurant_id = r.id), 0) as credit_held,
  (select count(*) from public.card_placements c where c.restaurant_id = r.id and c.active) as cards_held,
  (select count(*) from public.orders o where o.restaurant_id = r.id and o.status not in ('completed', 'cancelled')) as active_orders,
  (select count(*) from public.card_requests c where c.status = 'pending' and
    ((c.restaurant_id = r.id and c.to_status = 'pending') or (c.from_restaurant_id = r.id and c.from_status = 'pending'))) as pending_cards,
  (select count(*) from public.redemptions t where t.restaurant_id = r.id and t.token_date = public.rome_today() and t.status = 'failed') as failed_today,
  coalesce((select sum(t.amount) from public.redemptions t where t.restaurant_id = r.id and t.token_date = public.rome_today() and t.status = 'success'), 0) as tokens_today
from public.restaurants r;

create or replace view public.platform_summary with (security_invoker = true) as
select
  (select count(*) from public.restaurants where status = 'active') as active_restaurants,
  (select count(*) from public.restaurants where status = 'pending') as pending_restaurants,
  (select count(*) from public.students where status = 'active') as active_students,
  coalesce((select sum(total) from public.orders where status <> 'cancelled'), 0) as order_revenue,
  (select count(*) from public.redemptions where status = 'failed') as failed_redemptions,
  (select count(*) from public.coupons where status = 'active' and (valid_until is null or valid_until >= public.rome_today()) and (valid_from is null or valid_from <= public.rome_today())) as active_coupons;
