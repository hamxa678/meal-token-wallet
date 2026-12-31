-- Auth ids have one common, private profile row; account-specific data references it.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade
);
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
insert into public.profiles (id) select id from auth.users;
create function public.create_base_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
revoke execute on function public.create_base_profile() from public, anon, authenticated;
create trigger a_profile_created after insert on auth.users for each row execute function public.create_base_profile();
alter table public.students drop constraint students_id_fkey;
alter table public.students add constraint students_id_fkey foreign key (id) references public.profiles(id) on delete cascade;
alter table public.restaurants drop constraint restaurants_owner_id_fkey;
alter table public.restaurants add constraint restaurants_owner_id_fkey foreign key (owner_id) references public.profiles(id) on delete cascade;

-- Dashboard figures are calculated over every accessible row, not just the latest list page.
create view public.restaurant_summary with (security_invoker = true) as
select r.id as restaurant_id,
  coalesce((select sum(l.amount) from public.ledger l where l.restaurant_id = r.id), 0) as credit_held,
  (select count(*) from public.card_placements c where c.restaurant_id = r.id and c.active) as cards_held,
  (select count(*) from public.orders o where o.restaurant_id = r.id and o.status <> 'completed') as active_orders,
  (select count(*) from public.card_requests c where c.status = 'pending' and
    ((c.restaurant_id = r.id and c.to_status = 'pending') or (c.from_restaurant_id = r.id and c.from_status = 'pending'))) as pending_cards,
  (select count(*) from public.redemptions t where t.restaurant_id = r.id and t.token_date = public.rome_today() and t.status = 'failed') as failed_today,
  coalesce((select sum(t.amount) from public.redemptions t where t.restaurant_id = r.id and t.token_date = public.rome_today() and t.status = 'success'), 0) as tokens_today
from public.restaurants r;

create view public.platform_summary with (security_invoker = true) as
select
  (select count(*) from public.restaurants where status = 'active') as active_restaurants,
  (select count(*) from public.restaurants where status = 'pending') as pending_restaurants,
  (select count(*) from public.students where status = 'active') as active_students,
  coalesce((select sum(total) from public.orders), 0) as order_revenue,
  (select count(*) from public.redemptions where status = 'failed') as failed_redemptions,
  (select count(*) from public.coupons where status = 'active' and (valid_until is null or valid_until >= public.rome_today()) and (valid_from is null or valid_from <= public.rome_today())) as active_coupons;

grant select on public.restaurant_summary, public.platform_summary to authenticated;
grant all on public.restaurant_summary, public.platform_summary to service_role;
