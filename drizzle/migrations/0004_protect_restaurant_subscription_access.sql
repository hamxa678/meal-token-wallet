-- Live paid subscriptions and the one-month onboarding trial allow new restaurant operations.
-- Test subscriptions never grant published/live service access.
create function public.restaurant_has_access(p_id uuid) returns boolean language sql stable security definer set search_path = public as $$
select exists(select 1 from public.restaurant_details where restaurant_id=p_id and subscription_status='trial' and trial_ends_at > now())
 or exists(select 1 from public.subscriptions where restaurant_id=p_id and environment='live'
   and ((status in ('active','trialing','past_due') and (current_period_end is null or current_period_end>now()))
        or (status='canceled' and current_period_end>now())))
$$;
revoke execute on function public.restaurant_has_access(uuid) from public, anon, authenticated;
create function public.can_manage_restaurant() returns boolean language sql stable security definer set search_path = public as $$
 select public.restaurant_has_access(public.my_restaurant_id())
$$;
revoke execute on function public.can_manage_restaurant() from public, anon;
grant execute on function public.can_manage_restaurant() to authenticated;
create function public._paid_restaurant_id() returns uuid language plpgsql stable security definer set search_path = public as $$
declare r uuid := public._restaurant_id();
begin
 if not public.restaurant_has_access(r) then raise exception 'Choose a subscription or start your NEWUSER free month to use restaurant tools'; end if;
 return r;
end $$;
revoke execute on function public._paid_restaurant_id() from public, anon, authenticated;
alter policy "owner adds menu" on public.menu_items with check (restaurant_id=(select public.my_restaurant_id()) and (select public.can_manage_restaurant()));
alter policy "owner edits menu" on public.menu_items using (restaurant_id=(select public.my_restaurant_id()) and (select public.can_manage_restaurant())) with check (restaurant_id=(select public.my_restaurant_id()) and (select public.can_manage_restaurant()));
alter policy "owner removes menu" on public.menu_items using (restaurant_id=(select public.my_restaurant_id()) and (select public.can_manage_restaurant()));

create or replace function public.respond_card_request(p_id uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := public._paid_restaurant_id(); c public.card_requests; answer text := case when p_accept then 'accepted' else 'rejected' end;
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

create or replace function public.log_redemption(p_id uuid, p_student uuid, p_type text, p_amount numeric, p_success boolean, p_reason text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := public._paid_restaurant_id(); s public.students; old public.redemptions; rid uuid; amt numeric(8,2) := round(p_amount, 2);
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

create or replace function public.respond_welfare_request(p_id uuid, p_approve boolean) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := public._paid_restaurant_id();
begin
  update public.welfare_requests set status = case when p_approve then 'approved' else 'rejected' end
  where id = p_id and restaurant_id = me and status = 'pending';
  if not found then raise exception 'This request is no longer waiting'; end if;
end $$;
