create table public.billing_intents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  plan text not null check (plan in ('starter', 'professional', 'enterprise')),
  environment text not null check (environment in ('sandbox', 'live')),
  coupon_id uuid references public.coupons(id) on delete set null,
  discount_percent integer not null default 0,
  transaction_id text,
  created_at timestamptz not null default now()
);
create index billing_intents_user_idx on public.billing_intents(user_id);
create index billing_intents_restaurant_idx on public.billing_intents(restaurant_id);
create index billing_intents_coupon_idx on public.billing_intents(coupon_id);
grant select on public.billing_intents to authenticated;
grant all on public.billing_intents to service_role;
alter table public.billing_intents enable row level security;
create policy "read own checkout" on public.billing_intents for select to authenticated using (user_id = (select auth.uid()));

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  paddle_subscription_id text not null,
  paddle_customer_id text not null,
  plan text not null check (plan in ('starter', 'professional', 'enterprise')),
  price_id text not null,
  product_id text not null,
  status text not null,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  environment text not null check (environment in ('sandbox', 'live')),
  source_updated_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique(paddle_subscription_id, environment)
);
create index subscriptions_user_idx on public.subscriptions(user_id, environment, created_at desc);
create index subscriptions_restaurant_idx on public.subscriptions(restaurant_id);
grant select on public.subscriptions to authenticated;
grant all on public.subscriptions to service_role;
alter table public.subscriptions enable row level security;
create policy "read subscriptions" on public.subscriptions for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

create function public.begin_paid_checkout(p_plan text, p_environment text, p_coupon text default null) returns public.billing_intents
language plpgsql security definer set search_path = public as $$
declare me uuid := public._restaurant_id(); c public.coupons; b public.billing_intents;
begin
  if p_plan not in ('starter', 'professional', 'enterprise') or p_environment not in ('sandbox', 'live') then raise exception 'Invalid plan'; end if;
  if nullif(trim(p_coupon), '') is not null then
    c := public._coupon_for(p_coupon, me);
    if c.discount_percent = 100 then raise exception 'Use Start Free Trial for a free first month'; end if;
  end if;
  if exists (select 1 from public.subscriptions where user_id = auth.uid() and environment = p_environment
       and status in ('active', 'trialing', 'past_due') and (current_period_end is null or current_period_end > now())) then
    raise exception 'You already have a subscription. Use Manage billing to change plans';
  end if;
  insert into public.billing_intents (user_id, restaurant_id, plan, environment, coupon_id, discount_percent)
  values (auth.uid(), me, p_plan, p_environment, c.id, coalesce(c.discount_percent, 0)) returning * into b;
  return b;
end $$;
revoke execute on function public.begin_paid_checkout(text,text,text) from public, anon;
grant execute on function public.begin_paid_checkout(text,text,text) to authenticated;

-- Only the verified payment handler can change entitlement. Customer custom data alone never grants access.
create function public.apply_paid_subscription(p_intent uuid, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare b public.billing_intents; plan_name text := p_data->>'plan'; was_new boolean;
begin
  select * into b from public.billing_intents where id = p_intent for update;
  if b.id is null then raise exception 'Unknown checkout'; end if;
  if not exists (select 1 from public.subscriptions where paddle_subscription_id = p_data->>'subscription_id' and environment = b.environment)
     and b.plan is distinct from plan_name then raise exception 'Checkout plan mismatch'; end if;
  insert into public.subscriptions (user_id, restaurant_id, paddle_subscription_id, paddle_customer_id, plan, price_id, product_id,
    status, current_period_end, cancel_at_period_end, environment, source_updated_at)
  values (b.user_id, b.restaurant_id, p_data->>'subscription_id', p_data->>'customer_id', plan_name, p_data->>'price_id', p_data->>'product_id',
    p_data->>'status', nullif(p_data->>'period_end','')::timestamptz, coalesce((p_data->>'cancel_at_period_end')::boolean, false),
    b.environment, (p_data->>'updated_at')::timestamptz)
  on conflict(paddle_subscription_id,environment) do update set
    plan = excluded.plan, price_id = excluded.price_id, product_id = excluded.product_id, status = excluded.status,
    current_period_end = coalesce(excluded.current_period_end, public.subscriptions.current_period_end),
    cancel_at_period_end = excluded.cancel_at_period_end, source_updated_at = excluded.source_updated_at
  where public.subscriptions.user_id = b.user_id and public.subscriptions.source_updated_at < excluded.source_updated_at;
  if b.coupon_id is not null then
    insert into public.coupon_redemptions(coupon_id,restaurant_id) values(b.coupon_id,b.restaurant_id) on conflict do nothing;
    was_new := found;
    if was_new then update public.coupons set usage_count = usage_count + 1 where id = b.coupon_id; end if;
  end if;
end $$;
revoke execute on function public.apply_paid_subscription(uuid,jsonb) from public, anon, authenticated;
grant execute on function public.apply_paid_subscription(uuid,jsonb) to service_role;
alter publication supabase_realtime add table public.subscriptions;
