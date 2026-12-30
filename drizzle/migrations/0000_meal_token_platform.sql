-- Meal token platform: schema, access rules and money rules.

create type public.app_role as enum ('student', 'restaurant', 'admin');

-- ───────────── Tables ─────────────

create table public.user_roles (
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  primary key (user_id, role)
);

create table public.admin_invites (email text primary key);

create table public.students (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  full_name text not null,
  email text not null,
  phone text,
  date_of_birth date,
  university text not null,
  student_code text not null,
  course text not null,
  year_of_study text,
  status text not null default 'active' check (status in ('active', 'suspended')),
  created_at timestamptz not null default now()
);
create unique index students_code_key on public.students (lower(university), upper(student_code));

create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  cuisine text not null,
  address text not null,
  city text not null,
  status text not null default 'active' check (status in ('active', 'suspended', 'pending')),
  created_at timestamptz not null default now()
);

create table public.restaurant_details (
  restaurant_id uuid primary key references public.restaurants(id) on delete cascade,
  owner_name text not null,
  email text not null,
  phone text,
  seating_capacity integer,
  vat_number text,
  plan text check (plan in ('starter', 'professional', 'enterprise')),
  subscription_status text not null default 'none' check (subscription_status in ('none', 'trial', 'pending_payment', 'active')),
  trial_ends_at timestamptz
);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  price numeric(8,2) not null check (price > 0 and price <= 1000),
  description text not null default '' check (char_length(description) <= 300),
  category text not null check (char_length(category) between 1 and 50),
  available boolean not null default true,
  created_at timestamptz not null default now()
);
create index menu_items_restaurant_idx on public.menu_items (restaurant_id);

create table public.card_placements (
  student_id uuid not null references public.students(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  active boolean not null default true,
  deposited_at timestamptz not null default now(),
  primary key (student_id, restaurant_id)
);
create index card_placements_restaurant_idx on public.card_placements (restaurant_id);

create table public.card_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  from_restaurant_id uuid references public.restaurants(id) on delete cascade,
  to_status text not null default 'pending' check (to_status in ('pending', 'accepted', 'rejected')),
  from_status text check (from_status in ('pending', 'accepted', 'rejected')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  student_name text not null,
  student_code text not null,
  university text not null,
  created_at timestamptz not null default now()
);
create index card_requests_student_idx on public.card_requests (student_id, created_at desc);
create index card_requests_restaurant_idx on public.card_requests (restaurant_id, created_at desc);
create index card_requests_from_idx on public.card_requests (from_restaurant_id);

create table public.redemptions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  token_type text not null check (token_type in ('lunch', 'dinner')),
  amount numeric(8,2) not null check (amount > 0 and amount <= 100),
  status text not null check (status in ('success', 'failed')),
  failure_reason text,
  source text not null default 'pos' check (source in ('pos', 'welfare')),
  token_date date not null,
  student_name text not null,
  student_code text not null,
  created_at timestamptz not null default now()
);
-- Two tokens a day: each of lunch and dinner can succeed only once per student per day.
create unique index redemptions_one_per_meal on public.redemptions (student_id, token_date, token_type) where status = 'success';
create index redemptions_restaurant_idx on public.redemptions (restaurant_id, created_at desc);
create index redemptions_student_idx on public.redemptions (student_id, created_at desc);

create table public.welfare_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  token_type text not null check (token_type in ('lunch', 'dinner')),
  token_date date not null,
  amount numeric(8,2) not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'code_sent', 'redeemed', 'failed', 'cancelled')),
  code text,
  code_sent_at timestamptz,
  failure_reason text,
  student_name text not null,
  student_code text not null,
  university text not null,
  created_at timestamptz not null default now()
);
create index welfare_student_idx on public.welfare_requests (student_id, created_at desc);
create index welfare_restaurant_idx on public.welfare_requests (restaurant_id, created_at desc);

create table public.order_invites (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('split', 'buddy')),
  sender_id uuid not null references public.students(id) on delete cascade,
  recipient_id uuid not null references public.students(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  sender_name text not null,
  recipient_name text not null,
  restaurant_name text not null,
  amount numeric(8,2) not null default 0,
  verification_code text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'cancelled', 'used')),
  created_at timestamptz not null default now()
);
create index order_invites_sender_idx on public.order_invites (sender_id, created_at desc);
create index order_invites_recipient_idx on public.order_invites (recipient_id, created_at desc);
create index order_invites_restaurant_idx on public.order_invites (restaurant_id);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  student_name text not null,
  items jsonb not null,
  total numeric(10,2) not null,
  split_with text[] not null default '{}',
  tip numeric(8,2) not null default 0,
  buddy_id uuid references public.students(id) on delete set null,
  buddy_name text,
  buddy_code text,
  buddy_verified boolean not null default false,
  status text not null default 'new' check (status in ('new', 'preparing', 'ready', 'completed')),
  created_at timestamptz not null default now()
);
create index orders_restaurant_idx on public.orders (restaurant_id, created_at desc);
create index orders_student_idx on public.orders (student_id, created_at desc);
create index orders_buddy_idx on public.orders (buddy_id);

create table public.gift_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.students(id) on delete cascade,
  payer_id uuid not null references public.students(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  amount numeric(8,2) not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  requester_name text not null,
  requester_code text not null,
  payer_name text not null,
  restaurant_name text not null,
  created_at timestamptz not null default now()
);
create index gift_requests_requester_idx on public.gift_requests (requester_id, created_at desc);
create index gift_requests_payer_idx on public.gift_requests (payer_id, created_at desc);
create index gift_requests_restaurant_idx on public.gift_requests (restaurant_id);

-- Every credit movement. A balance is the sum for one student at one restaurant.
create table public.ledger (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  kind text not null check (kind in ('token_credit', 'order', 'gift_sent', 'gift_received', 'tip_received')),
  amount numeric(10,2) not null,
  description text not null,
  redemption_id uuid references public.redemptions(id) on delete cascade,
  order_id uuid references public.orders(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index ledger_student_idx on public.ledger (student_id, restaurant_id);
create index ledger_restaurant_idx on public.ledger (restaurant_id, created_at desc);
create index ledger_redemption_idx on public.ledger (redemption_id);
create index ledger_order_idx on public.ledger (order_id);

create table public.platform_settings (
  id boolean primary key default true check (id),
  lunch_token_price numeric(8,2) not null default 4.30 check (lunch_token_price > 0 and lunch_token_price <= 100),
  dinner_token_price numeric(8,2) not null default 11.80 check (dinner_token_price > 0 and dinner_token_price <= 100),
  platform_fee_percent numeric(5,2) not null default 5 check (platform_fee_percent between 0 and 100),
  announcement text not null default '' check (char_length(announcement) <= 1000)
);
insert into public.platform_settings (id) values (true);

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code) and char_length(code) between 3 and 30),
  description text not null,
  discount_percent integer not null check (discount_percent between 1 and 100),
  applicable_to text not null default 'all' check (applicable_to in ('all', 'specific')),
  restaurant_ids uuid[] not null default '{}',
  valid_from date,
  valid_until date,
  usage_count integer not null default 0,
  max_usage integer,
  new_only boolean not null default false,
  status text not null default 'active' check (status in ('active', 'disabled')),
  created_at timestamptz not null default now()
);
insert into public.coupons (code, description, discount_percent, new_only)
values ('NEWUSER', 'First month free for new restaurants', 100, true);

create table public.coupon_redemptions (
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (coupon_id, restaurant_id)
);
create index coupon_redemptions_restaurant_idx on public.coupon_redemptions (restaurant_id);

-- ───────────── Helpers ─────────────

create function public.app_now() returns timestamptz language sql stable set search_path = public as $$ select now() $$;

create function public.rome_today() returns date language sql stable set search_path = public as $$
  select (public.app_now() at time zone 'Europe/Rome')::date
$$;

-- Lunch 11:00-15:00, dinner 18:00-21:00, Italian time.
create function public.meal_window() returns text language sql stable set search_path = public as $$
  select case
    when extract(hour from public.app_now() at time zone 'Europe/Rome') >= 11 and extract(hour from public.app_now() at time zone 'Europe/Rome') < 15 then 'lunch'
    when extract(hour from public.app_now() at time zone 'Europe/Rome') >= 18 and extract(hour from public.app_now() at time zone 'Europe/Rome') < 21 then 'dinner'
  end
$$;

create function public.has_role(_user_id uuid, _role public.app_role) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role(auth.uid(), 'admin')
$$;

create function public.my_restaurant_id() returns uuid language sql stable security definer set search_path = public as $$
  select id from public.restaurants where owner_id = auth.uid()
$$;

-- Students a restaurant has dealt with (card holders past and present, customers, remote requests).
create function public.my_student_ids() returns setof uuid language sql stable security definer set search_path = public as $$
  select student_id from public.card_placements where restaurant_id = public.my_restaurant_id()
  union select student_id from public.card_requests where restaurant_id = public.my_restaurant_id() or from_restaurant_id = public.my_restaurant_id()
  union select student_id from public.ledger where restaurant_id = public.my_restaurant_id()
  union select student_id from public.redemptions where restaurant_id = public.my_restaurant_id()
  union select student_id from public.welfare_requests where restaurant_id = public.my_restaurant_id()
$$;

create function public._student() returns public.students language plpgsql stable security definer set search_path = public as $$
declare s public.students;
begin
  select * into s from public.students where id = auth.uid();
  if s.id is null then raise exception 'Sign in with a student account'; end if;
  if s.status <> 'active' then raise exception 'Your account is suspended'; end if;
  return s;
end $$;

create function public._restaurant_id() returns uuid language plpgsql stable security definer set search_path = public as $$
declare r public.restaurants;
begin
  select * into r from public.restaurants where owner_id = auth.uid();
  if r.id is null then raise exception 'Sign in with a restaurant account'; end if;
  if r.status <> 'active' then raise exception 'Your restaurant is not active'; end if;
  return r.id;
end $$;

create function public._open_restaurant(p_id uuid) returns public.restaurants language plpgsql stable security definer set search_path = public as $$
declare r public.restaurants;
begin
  select * into r from public.restaurants where id = p_id and status = 'active';
  if r.id is null then raise exception 'This restaurant is not available'; end if;
  return r;
end $$;

create function public._lock(p_id uuid) returns void language sql security definer set search_path = public as $$
  select pg_advisory_xact_lock(hashtextextended(p_id::text, 0))
$$;

create function public._balance(p_student uuid, p_restaurant uuid) returns numeric language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount), 0) from public.ledger where student_id = p_student and restaurant_id = p_restaurant
$$;

-- ───────────── Sign-up ─────────────

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  kind text := m->>'account_type';
  rid uuid;
  f text;
begin
  if kind = 'student' then
    foreach f in array array['first_name', 'last_name', 'university', 'student_code', 'course'] loop
      if coalesce(trim(m->>f), '') = '' or char_length(m->>f) > 120 then raise exception 'Invalid %', f; end if;
    end loop;
    insert into public.students (id, first_name, last_name, full_name, email, phone, date_of_birth, university, student_code, course, year_of_study)
    values (new.id, trim(m->>'first_name'), trim(m->>'last_name'), trim(m->>'first_name') || ' ' || trim(m->>'last_name'),
      new.email, nullif(left(trim(m->>'phone'), 40), ''), nullif(m->>'date_of_birth', '')::date,
      trim(m->>'university'), upper(trim(m->>'student_code')), trim(m->>'course'), nullif(left(m->>'year_of_study', 10), ''));
    insert into public.user_roles (user_id, role) values (new.id, 'student');
  elsif kind = 'restaurant' then
    foreach f in array array['restaurant_name', 'owner_name', 'address', 'city', 'cuisine'] loop
      if coalesce(trim(m->>f), '') = '' or char_length(m->>f) > 200 then raise exception 'Invalid %', f; end if;
    end loop;
    insert into public.restaurants (owner_id, name, cuisine, address, city)
    values (new.id, trim(m->>'restaurant_name'), trim(m->>'cuisine'), trim(m->>'address'), trim(m->>'city'))
    returning id into rid;
    insert into public.restaurant_details (restaurant_id, owner_name, email, phone, seating_capacity, vat_number)
    values (rid, trim(m->>'owner_name'), new.email, nullif(left(trim(m->>'phone'), 40), ''),
      nullif(left(regexp_replace(coalesce(m->>'seating_capacity', ''), '[^0-9]', '', 'g'), 6), '')::integer,
      nullif(left(trim(m->>'vat_number'), 40), ''));
    insert into public.user_roles (user_id, role) values (new.id, 'restaurant');
  end if;
  return new;
end $$;

-- Admin rights only go to invited emails, and only once the email is confirmed.
create function public.grant_invited_admin() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null and exists (select 1 from public.admin_invites where lower(email) = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create trigger on_auth_user_confirmed after insert or update of email_confirmed_at on auth.users for each row execute function public.grant_invited_admin();

-- ───────────── Card deposit and swap ─────────────

create function public.request_card(p_restaurant uuid, p_from uuid default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare s public.students := public._student(); rid uuid;
begin
  perform public._open_restaurant(p_restaurant);
  perform public._lock(s.id);
  if exists (select 1 from public.card_requests where student_id = s.id and status = 'pending' and restaurant_id = p_restaurant) then
    raise exception 'You already have a pending request for this restaurant';
  end if;
  if p_from is null then
    if exists (select 1 from public.card_placements where student_id = s.id and restaurant_id = p_restaurant and active) then
      raise exception 'Your card is already at this restaurant';
    end if;
  else
    if p_from = p_restaurant then raise exception 'Choose two different restaurants'; end if;
    if not exists (select 1 from public.card_placements where student_id = s.id and restaurant_id = p_from and active) then
      raise exception 'Your card is not at that restaurant';
    end if;
    if not exists (select 1 from public.card_placements where student_id = s.id and restaurant_id = p_restaurant) then
      raise exception 'You can only swap to a restaurant you have used before';
    end if;
  end if;
  insert into public.card_requests (student_id, restaurant_id, from_restaurant_id, from_status, student_name, student_code, university)
  values (s.id, p_restaurant, p_from, case when p_from is null then null else 'pending' end, s.full_name, s.student_code, s.university)
  returning id into rid;
  return rid;
end $$;

create function public.respond_card_request(p_id uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := public._restaurant_id(); c public.card_requests; answer text := case when p_accept then 'accepted' else 'rejected' end;
begin
  select * into c from public.card_requests where id = p_id for update;
  if c.id is null or c.status <> 'pending' then raise exception 'This request is no longer open'; end if;
  if c.restaurant_id = me and c.to_status = 'pending' then c.to_status := answer;
  elsif c.from_restaurant_id = me and c.from_status = 'pending' then c.from_status := answer;
  else raise exception 'Nothing for you to answer on this request';
  end if;
  if c.to_status = 'rejected' or c.from_status = 'rejected' then
    c.status := 'rejected';
  elsif c.to_status = 'accepted' and coalesce(c.from_status, 'accepted') = 'accepted' then
    c.status := 'accepted';
    if c.from_restaurant_id is not null then
      update public.card_placements set active = false where student_id = c.student_id and restaurant_id = c.from_restaurant_id;
    end if;
    insert into public.card_placements (student_id, restaurant_id) values (c.student_id, c.restaurant_id)
    on conflict (student_id, restaurant_id) do update set active = true, deposited_at = now();
  end if;
  update public.card_requests set to_status = c.to_status, from_status = c.from_status, status = c.status where id = c.id;
end $$;

-- ───────────── Token redemption at the POS ─────────────

create function public.log_redemption(p_id uuid, p_student uuid, p_type text, p_amount numeric, p_success boolean, p_reason text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := public._restaurant_id(); s public.students; old public.redemptions; rid uuid; amt numeric(8,2) := round(p_amount, 2);
begin
  if p_type is null or p_type not in ('lunch', 'dinner') then raise exception 'Choose lunch or dinner'; end if;
  if amt is null or amt <= 0 or amt > 100 then raise exception 'Enter a valid token amount'; end if;
  select * into s from public.students where id = p_student;
  if s.id is null then raise exception 'Student not found'; end if;
  if p_id is not null then
    select * into old from public.redemptions where id = p_id and restaurant_id = me for update;
    if old.id is null then raise exception 'Redemption not found'; end if;
  end if;
  if (p_id is null or old.student_id <> p_student)
     and not exists (select 1 from public.card_placements where student_id = p_student and restaurant_id = me and active) then
    raise exception 'This student''s card is not with you';
  end if;
  if p_success and s.status <> 'active' then raise exception 'This student account is suspended'; end if;
  perform public._lock(x) from (select distinct x from unnest(array[p_student, old.student_id]) x where x is not null order by x) q;

  begin
    if p_id is null then
      insert into public.redemptions (student_id, restaurant_id, token_type, amount, status, failure_reason, token_date, student_name, student_code)
      values (p_student, me, p_type, amt, case when p_success then 'success' else 'failed' end,
        case when p_success then null else nullif(left(trim(p_reason), 300), '') end, public.rome_today(), s.full_name, s.student_code)
      returning id into rid;
    else
      rid := p_id;
      delete from public.ledger where redemption_id = p_id;
      update public.redemptions set student_id = p_student, token_type = p_type, amount = amt,
        status = case when p_success then 'success' else 'failed' end,
        failure_reason = case when p_success then null else nullif(left(trim(p_reason), 300), '') end,
        student_name = s.full_name, student_code = s.student_code
      where id = p_id;
    end if;
  exception when unique_violation then
    raise exception 'This student''s % token has already been redeemed for that day', p_type;
  end;

  if p_success then
    insert into public.ledger (student_id, restaurant_id, kind, amount, description, redemption_id)
    values (p_student, me, 'token_credit', amt, initcap(p_type) || ' token redeemed', rid);
  end if;
  if public._balance(p_student, me) < 0 or (old.id is not null and public._balance(old.student_id, me) < 0) then
    raise exception 'This credit has already been spent, so the redemption cannot be reduced';
  end if;
  return rid;
end $$;

-- ───────────── 360 Welfare (remote redemption) ─────────────

create function public.create_welfare_request(p_restaurant uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare s public.students := public._student(); w text := public.meal_window(); d date := public.rome_today(); price numeric; rid uuid;
begin
  if w is null then raise exception 'Token codes can only be used between 11:00-15:00 or 18:00-21:00'; end if;
  perform public._open_restaurant(p_restaurant);
  perform public._lock(s.id);
  if exists (select 1 from public.redemptions where student_id = s.id and token_date = d and token_type = w and status = 'success') then
    raise exception 'You have already redeemed today''s % token', w;
  end if;
  if exists (select 1 from public.welfare_requests where student_id = s.id and token_date = d and token_type = w and status in ('pending', 'approved', 'code_sent')) then
    raise exception 'You already have an open request for this token';
  end if;
  select case when w = 'lunch' then lunch_token_price else dinner_token_price end into price from public.platform_settings;
  insert into public.welfare_requests (student_id, restaurant_id, token_type, token_date, amount, student_name, student_code, university)
  values (s.id, p_restaurant, w, d, price, s.full_name, s.student_code, s.university) returning id into rid;
  return rid;
end $$;

create function public.cancel_welfare_request(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update public.welfare_requests set status = 'cancelled' where id = p_id and student_id = auth.uid() and status in ('pending', 'approved');
  if not found then raise exception 'This request can no longer be cancelled'; end if;
end $$;

create function public.respond_welfare_request(p_id uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := public._restaurant_id();
begin
  update public.welfare_requests set status = case when p_approve then 'approved' else 'rejected' end
  where id = p_id and restaurant_id = me and status = 'pending';
  if not found then raise exception 'This request is no longer waiting'; end if;
end $$;

create function public.send_welfare_code(p_id uuid, p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare s public.students := public._student(); w public.welfare_requests; c text := upper(trim(p_code));
begin
  if c is null or c !~ '^[A-Z0-9-]{4,12}$' then raise exception 'Enter the 4-12 character code from 360 Welfare'; end if;
  select * into w from public.welfare_requests where id = p_id and student_id = s.id for update;
  if w.id is null or w.status <> 'approved' then raise exception 'This request is not waiting for a code'; end if;
  if w.token_date <> public.rome_today() or public.meal_window() is distinct from w.token_type then
    raise exception 'The % time window has closed', w.token_type;
  end if;
  update public.welfare_requests set status = 'code_sent', code = c, code_sent_at = public.app_now() where id = p_id;
end $$;

-- The restaurant decides the outcome, even after the 1-minute timer has run out.
create function public.resolve_welfare_request(p_id uuid, p_success boolean, p_reason text default null) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := public._restaurant_id(); w public.welfare_requests; rid uuid; reason text := nullif(left(trim(p_reason), 300), '');
begin
  select * into w from public.welfare_requests where id = p_id and restaurant_id = me for update;
  if w.id is null or w.status <> 'code_sent' then raise exception 'This request is not waiting for a result'; end if;
  perform public._lock(w.student_id);
  begin
    insert into public.redemptions (student_id, restaurant_id, token_type, amount, status, failure_reason, source, token_date, student_name, student_code)
    values (w.student_id, me, w.token_type, w.amount, case when p_success then 'success' else 'failed' end,
      case when p_success then null else reason end, 'welfare', w.token_date, w.student_name, w.student_code)
    returning id into rid;
  exception when unique_violation then
    raise exception 'This student''s % token has already been redeemed today', w.token_type;
  end;
  if p_success then
    insert into public.ledger (student_id, restaurant_id, kind, amount, description, redemption_id)
    values (w.student_id, me, 'token_credit', w.amount, initcap(w.token_type) || ' token redeemed (360 Welfare)', rid);
  end if;
  update public.welfare_requests set status = case when p_success then 'redeemed' else 'failed' end,
    failure_reason = case when p_success then null else reason end where id = p_id;
end $$;

-- ───────────── Friends, split bills, buddy delivery ─────────────

create function public.search_students(p_query text) returns table (id uuid, full_name text, student_code text, university text)
language plpgsql stable security definer set search_path = public as $$
declare me public.students := public._student(); q text := replace(replace(replace(trim(p_query), '\', '\\'), '%', '\%'), '_', '\_');
begin
  if char_length(q) < 2 then return; end if;
  return query select s.id, s.full_name, s.student_code, s.university from public.students s
    where s.id <> me.id and s.status = 'active' and (s.full_name ilike '%' || q || '%' or s.student_code ilike q || '%')
    order by s.full_name, s.id limit 8;
end $$;

create function public.create_order_invite(p_kind text, p_recipient uuid, p_restaurant uuid, p_amount numeric default 0)
returns uuid language plpgsql security definer set search_path = public as $$
declare me public.students := public._student(); r public.restaurants := public._open_restaurant(p_restaurant); friend public.students; rid uuid;
begin
  if p_kind is null or p_kind not in ('split', 'buddy') then raise exception 'Unknown request'; end if;
  select * into friend from public.students where id = p_recipient and status = 'active';
  if friend.id is null or friend.id = me.id then raise exception 'Choose a friend'; end if;
  if p_kind = 'split' and (p_amount is null or p_amount <= 0 or p_amount > 1000) then raise exception 'Add items before asking friends to split'; end if;
  update public.order_invites set status = 'cancelled'
    where sender_id = me.id and recipient_id = friend.id and restaurant_id = r.id and kind = p_kind and status in ('pending', 'accepted');
  insert into public.order_invites (kind, sender_id, recipient_id, restaurant_id, sender_name, recipient_name, restaurant_name, amount)
  values (p_kind, me.id, friend.id, r.id, me.full_name, friend.full_name, r.name, case when p_kind = 'split' then round(p_amount, 2) else 0 end)
  returning id into rid;
  return rid;
end $$;

create function public.respond_order_invite(p_id uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare me public.students := public._student(); i public.order_invites;
begin
  select * into i from public.order_invites where id = p_id and recipient_id = me.id for update;
  if i.id is null or i.status <> 'pending' or i.created_at < now() - interval '2 hours' then raise exception 'This request has expired'; end if;
  if p_accept and i.kind = 'split' and public._balance(me.id, i.restaurant_id) < i.amount then
    raise exception 'You do not have enough credit at %', i.restaurant_name;
  end if;
  update public.order_invites set status = case when p_accept then 'accepted' else 'rejected' end,
    verification_code = case when p_accept and i.kind = 'buddy' then upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)) end
  where id = p_id;
end $$;

create function public.cancel_order_invite(p_id uuid) returns void language sql security definer set search_path = public as $$
  update public.order_invites set status = 'cancelled' where id = p_id and sender_id = auth.uid() and status in ('pending', 'accepted')
$$;

create function public.place_order(p_restaurant uuid, p_items jsonb, p_split uuid[] default '{}', p_buddy uuid default null, p_tip numeric default 0)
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
  for inv in select * from public.order_invites where id = any(splits) for update loop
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

-- For buddy orders, completing from "ready" means the restaurant matched the code; the tip is paid then.
create function public.advance_order(p_id uuid) returns text language plpgsql security definer set search_path = public as $$
declare me uuid := public._restaurant_id(); o public.orders; step text;
begin
  select * into o from public.orders where id = p_id and restaurant_id = me for update;
  if o.id is null then raise exception 'Order not found'; end if;
  step := case o.status when 'new' then 'preparing' when 'preparing' then 'ready' when 'ready' then 'completed' end;
  if step is null then raise exception 'This order is already completed'; end if;
  update public.orders set status = step, buddy_verified = buddy_verified or (step = 'completed' and buddy_id is not null) where id = p_id;
  if step = 'completed' and o.buddy_id is not null and o.tip > 0 then
    insert into public.ledger (student_id, restaurant_id, kind, amount, description, order_id)
    values (o.buddy_id, me, 'tip_received', o.tip, 'Delivery tip from ' || o.student_name, o.id);
  end if;
  return step;
end $$;

-- ───────────── Gifts (credit only, same restaurant) ─────────────

create function public._transfer(p_from uuid, p_to uuid, p_restaurant uuid, p_amount numeric) returns void
language plpgsql security definer set search_path = public as $$
declare a public.students; b public.students; rname text;
begin
  select * into a from public.students where id = p_from and status = 'active';
  select * into b from public.students where id = p_to and status = 'active';
  if a.id is null or b.id is null or a.id = b.id then raise exception 'This gift cannot be sent'; end if;
  select name into rname from public.restaurants where id = p_restaurant;
  perform public._lock(x) from unnest(array[least(p_from, p_to), greatest(p_from, p_to)]) x;
  if public._balance(p_from, p_restaurant) < p_amount then raise exception 'Not enough credit at %', rname; end if;
  insert into public.ledger (student_id, restaurant_id, kind, amount, description) values
    (p_from, p_restaurant, 'gift_sent', -p_amount, 'Sent to ' || b.full_name),
    (p_to, p_restaurant, 'gift_received', p_amount, 'From ' || a.full_name);
end $$;

create function public.send_gift(p_recipient uuid, p_restaurant uuid, p_amount numeric) returns void
language plpgsql security definer set search_path = public as $$
declare me public.students := public._student(); amt numeric(8,2) := round(p_amount, 2);
begin
  if amt is null or amt < 0.5 or amt > 1000 then raise exception 'The smallest gift is €0.50'; end if;
  perform public._open_restaurant(p_restaurant);
  perform public._transfer(me.id, p_recipient, p_restaurant, amt);
end $$;

create function public.create_gift_request(p_payer uuid, p_restaurant uuid, p_amount numeric) returns uuid
language plpgsql security definer set search_path = public as $$
declare me public.students := public._student(); r public.restaurants := public._open_restaurant(p_restaurant);
  friend public.students; amt numeric(8,2) := round(p_amount, 2); rid uuid;
begin
  if amt is null or amt < 0.5 or amt > 1000 then raise exception 'The smallest gift is €0.50'; end if;
  select * into friend from public.students where id = p_payer and status = 'active';
  if friend.id is null or friend.id = me.id then raise exception 'Choose a friend'; end if;
  insert into public.gift_requests (requester_id, payer_id, restaurant_id, amount, requester_name, requester_code, payer_name, restaurant_name)
  values (me.id, friend.id, r.id, amt, me.full_name, me.student_code, friend.full_name, r.name) returning id into rid;
  return rid;
end $$;

create function public.respond_gift_request(p_id uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare me public.students := public._student(); g public.gift_requests;
begin
  select * into g from public.gift_requests where id = p_id and payer_id = me.id for update;
  if g.id is null or g.status <> 'pending' then raise exception 'This request is no longer open'; end if;
  if p_accept then perform public._transfer(me.id, g.requester_id, g.restaurant_id, g.amount); end if;
  update public.gift_requests set status = case when p_accept then 'accepted' else 'rejected' end where id = p_id;
end $$;

-- ───────────── Restaurant subscription ─────────────

create function public._coupon_for(p_code text, p_restaurant uuid) returns public.coupons
language plpgsql security definer set search_path = public as $$
declare c public.coupons; d public.restaurant_details;
begin
  select * into c from public.coupons where code = upper(trim(p_code)) for update;
  select * into d from public.restaurant_details where restaurant_id = p_restaurant;
  if c.id is null or c.status <> 'active'
     or (c.valid_from is not null and public.rome_today() < c.valid_from)
     or (c.valid_until is not null and public.rome_today() > c.valid_until)
     or (c.max_usage is not null and c.usage_count >= c.max_usage)
     or (c.applicable_to = 'specific' and not p_restaurant = any(c.restaurant_ids)) then
    raise exception 'Invalid coupon code';
  end if;
  if exists (select 1 from public.coupon_redemptions where coupon_id = c.id and restaurant_id = p_restaurant) then
    raise exception 'You have already used this coupon';
  end if;
  if c.new_only and (d.subscription_status in ('trial', 'active')
      or exists (select 1 from public.coupon_redemptions where restaurant_id = p_restaurant)) then
    raise exception 'This coupon is only for new restaurants';
  end if;
  return c;
end $$;

create function public.check_coupon(p_code text) returns integer language plpgsql security definer set search_path = public as $$
begin
  return (public._coupon_for(p_code, public._restaurant_id())).discount_percent;
end $$;

-- No card payment is taken here: a plan without a free month is recorded as waiting for payment.
create function public.subscribe(p_plan text, p_coupon text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := public._restaurant_id(); c public.coupons; price numeric; due numeric; d public.restaurant_details;
begin
  price := case p_plan when 'starter' then 29 when 'professional' then 59 when 'enterprise' then 99 end;
  if price is null then raise exception 'Choose a plan'; end if;
  select * into d from public.restaurant_details where restaurant_id = me for update;
  due := price;
  if nullif(trim(p_coupon), '') is not null then
    c := public._coupon_for(p_coupon, me);
    due := round(price * (100 - c.discount_percent) / 100.0, 2);
    insert into public.coupon_redemptions (coupon_id, restaurant_id) values (c.id, me);
    update public.coupons set usage_count = usage_count + 1 where id = c.id;
  end if;
  if due = 0 then
    d.subscription_status := 'trial'; d.trial_ends_at := public.app_now() + interval '1 month';
  elsif not (d.subscription_status = 'trial' and d.trial_ends_at > public.app_now()) then
    d.subscription_status := 'pending_payment'; d.trial_ends_at := null;
  end if;
  update public.restaurant_details set plan = p_plan, subscription_status = d.subscription_status, trial_ends_at = d.trial_ends_at
  where restaurant_id = me;
  return jsonb_build_object('status', d.subscription_status, 'amount_due', due, 'trial_ends_at', d.trial_ends_at);
end $$;

-- ───────────── Summaries (respect each viewer's access) ─────────────

create view public.balances with (security_invoker = true) as
  select student_id, restaurant_id, sum(amount) as balance from public.ledger group by 1, 2;

create view public.restaurant_students with (security_invoker = true) as
  with pairs as (
    select student_id, restaurant_id from public.card_placements
    union select student_id, restaurant_id from public.ledger
    union select student_id, restaurant_id from public.redemptions
  )
  select p.restaurant_id, s.id as student_id, s.full_name, s.student_code, s.university, s.course, s.email,
    coalesce(c.active, false) as card_active, c.deposited_at,
    exists (select 1 from public.card_requests q where q.student_id = s.id and q.from_restaurant_id = p.restaurant_id and q.status = 'pending') as pending_swap,
    coalesce((select sum(l.amount) from public.ledger l where l.student_id = s.id and l.restaurant_id = p.restaurant_id), 0) as balance,
    coalesce((select -sum(l.amount) from public.ledger l where l.student_id = s.id and l.restaurant_id = p.restaurant_id and l.kind = 'order'), 0) as total_spent,
    (select count(*) from public.redemptions t where t.student_id = s.id and t.restaurant_id = p.restaurant_id and t.status = 'success') as tokens_redeemed,
    (select count(*) from public.orders o where o.student_id = s.id and o.restaurant_id = p.restaurant_id) as total_orders,
    greatest(
      (select max(l.created_at) from public.ledger l where l.student_id = s.id and l.restaurant_id = p.restaurant_id),
      (select max(t.created_at) from public.redemptions t where t.student_id = s.id and t.restaurant_id = p.restaurant_id)
    ) as last_visit
  from pairs p
  join public.students s on s.id = p.student_id
  left join public.card_placements c on c.student_id = p.student_id and c.restaurant_id = p.restaurant_id;

create view public.admin_restaurant_stats with (security_invoker = true) as
  select r.id as restaurant_id,
    (select count(*) from public.card_placements c where c.restaurant_id = r.id and c.active) as total_students,
    coalesce((select sum(o.total) from public.orders o where o.restaurant_id = r.id), 0) as total_revenue
  from public.restaurants r;

create view public.admin_student_stats with (security_invoker = true) as
  select s.id as student_id,
    coalesce((select -sum(l.amount) from public.ledger l where l.student_id = s.id and l.kind = 'order'), 0) as total_spent,
    (select string_agg(r.name, ', ') from public.card_placements c join public.restaurants r on r.id = c.restaurant_id
      where c.student_id = s.id and c.active) as current_restaurants
  from public.students s;

-- ───────────── Grants and row access ─────────────

revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;
grant select on public.user_roles, public.students, public.restaurants, public.restaurant_details, public.menu_items,
  public.card_placements, public.card_requests, public.redemptions, public.welfare_requests, public.order_invites,
  public.orders, public.gift_requests, public.ledger, public.platform_settings, public.coupons, public.coupon_redemptions,
  public.balances, public.restaurant_students, public.admin_restaurant_stats, public.admin_student_stats to authenticated;
-- Direct writes: menu (owner) and admin edits only. All money and requests go through the functions above.
grant insert, update, delete on public.menu_items, public.coupons to authenticated;
grant update (first_name, last_name, full_name, email, university, course, status) on public.students to authenticated;
grant update (name, cuisine, address, city, status) on public.restaurants to authenticated;
grant update (email, vat_number, plan, subscription_status, trial_ends_at) on public.restaurant_details to authenticated;
grant update on public.platform_settings to authenticated;

alter table public.user_roles enable row level security;
alter table public.admin_invites enable row level security;
alter table public.students enable row level security;
alter table public.restaurants enable row level security;
alter table public.restaurant_details enable row level security;
alter table public.menu_items enable row level security;
alter table public.card_placements enable row level security;
alter table public.card_requests enable row level security;
alter table public.redemptions enable row level security;
alter table public.welfare_requests enable row level security;
alter table public.order_invites enable row level security;
alter table public.orders enable row level security;
alter table public.gift_requests enable row level security;
alter table public.ledger enable row level security;
alter table public.platform_settings enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_redemptions enable row level security;

create policy "own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create policy "read students" on public.students for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()) or id in (select public.my_student_ids()));
create policy "admin edits students" on public.students for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "read restaurants" on public.restaurants for select to authenticated using (true);
create policy "admin edits restaurants" on public.restaurants for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "read own details" on public.restaurant_details for select to authenticated
  using (restaurant_id = (select public.my_restaurant_id()) or (select public.is_admin()));
create policy "admin edits details" on public.restaurant_details for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "read menus" on public.menu_items for select to authenticated using (true);
create policy "owner adds menu" on public.menu_items for insert to authenticated
  with check (restaurant_id = (select public.my_restaurant_id()));
create policy "owner edits menu" on public.menu_items for update to authenticated
  using (restaurant_id = (select public.my_restaurant_id())) with check (restaurant_id = (select public.my_restaurant_id()));
create policy "owner removes menu" on public.menu_items for delete to authenticated
  using (restaurant_id = (select public.my_restaurant_id()));

create policy "read placements" on public.card_placements for select to authenticated
  using (student_id = (select auth.uid()) or restaurant_id = (select public.my_restaurant_id()) or (select public.is_admin()));
create policy "read card requests" on public.card_requests for select to authenticated
  using (student_id = (select auth.uid()) or restaurant_id = (select public.my_restaurant_id())
    or from_restaurant_id = (select public.my_restaurant_id()) or (select public.is_admin()));
create policy "read redemptions" on public.redemptions for select to authenticated
  using (student_id = (select auth.uid()) or restaurant_id = (select public.my_restaurant_id()) or (select public.is_admin()));
create policy "read welfare" on public.welfare_requests for select to authenticated
  using (student_id = (select auth.uid()) or restaurant_id = (select public.my_restaurant_id()) or (select public.is_admin()));
create policy "read invites" on public.order_invites for select to authenticated
  using (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()));
create policy "read orders" on public.orders for select to authenticated
  using (student_id = (select auth.uid()) or buddy_id = (select auth.uid())
    or restaurant_id = (select public.my_restaurant_id()) or (select public.is_admin()));
create policy "read gift requests" on public.gift_requests for select to authenticated
  using (requester_id = (select auth.uid()) or payer_id = (select auth.uid()) or (select public.is_admin()));
create policy "read ledger" on public.ledger for select to authenticated
  using (student_id = (select auth.uid()) or restaurant_id = (select public.my_restaurant_id()) or (select public.is_admin()));

create policy "read settings" on public.platform_settings for select to authenticated using (true);
create policy "admin edits settings" on public.platform_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "admin reads coupons" on public.coupons for select to authenticated using ((select public.is_admin()));
create policy "admin adds coupons" on public.coupons for insert to authenticated with check ((select public.is_admin()));
create policy "admin edits coupons" on public.coupons for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin removes coupons" on public.coupons for delete to authenticated using ((select public.is_admin()));
create policy "read coupon use" on public.coupon_redemptions for select to authenticated
  using (restaurant_id = (select public.my_restaurant_id()) or (select public.is_admin()));

-- Functions: signed-in users only; internal helpers not callable from the app at all.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.app_now(), public.rome_today(), public.meal_window(), public.has_role(uuid, public.app_role), public.is_admin(),
  public.my_restaurant_id(), public.my_student_ids(), public.request_card(uuid, uuid), public.respond_card_request(uuid, boolean),
  public.log_redemption(uuid, uuid, text, numeric, boolean, text), public.create_welfare_request(uuid),
  public.cancel_welfare_request(uuid), public.respond_welfare_request(uuid, boolean), public.send_welfare_code(uuid, text),
  public.resolve_welfare_request(uuid, boolean, text), public.search_students(text),
  public.create_order_invite(text, uuid, uuid, numeric), public.respond_order_invite(uuid, boolean),
  public.cancel_order_invite(uuid), public.place_order(uuid, jsonb, uuid[], uuid, numeric), public.advance_order(uuid),
  public.send_gift(uuid, uuid, numeric), public.create_gift_request(uuid, uuid, numeric),
  public.respond_gift_request(uuid, boolean), public.check_coupon(text), public.subscribe(text, text)
to authenticated, service_role;

-- ───────────── Live updates ─────────────

alter publication supabase_realtime add table
  public.welfare_requests, public.order_invites, public.orders, public.card_requests,
  public.gift_requests, public.ledger, public.redemptions;
