alter table public.platform_settings
  add column lunch_starts_at time not null default '11:00',
  add column lunch_ends_at time not null default '15:00',
  add column dinner_starts_at time not null default '18:00',
  add column dinner_ends_at time not null default '21:00',
  add constraint platform_settings_lunch_window_check check (lunch_starts_at < lunch_ends_at),
  add constraint platform_settings_dinner_window_check check (dinner_starts_at < dinner_ends_at),
  add constraint platform_settings_windows_order_check check (lunch_ends_at <= dinner_starts_at);

create or replace function public.meal_window() returns text language sql stable set search_path = public as $$
  select case
    when clock.italy_time >= s.lunch_starts_at and clock.italy_time < s.lunch_ends_at then 'lunch'
    when clock.italy_time >= s.dinner_starts_at and clock.italy_time < s.dinner_ends_at then 'dinner'
  end
  from public.platform_settings s
  cross join lateral (select (public.app_now() at time zone 'Europe/Rome')::time as italy_time) clock
  where s.id = true
$$;

create or replace function public.create_welfare_request(p_restaurant uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare s public.students := public._student(); w text := public.meal_window(); d date := public.rome_today(); price numeric; rid uuid;
begin
  if w is null then raise exception 'Token codes can only be used during the lunch or dinner windows set by the admin'; end if;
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