create or replace function public._coupon_for(p_code text, p_restaurant uuid) returns public.coupons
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
      or exists (select 1 from public.coupon_redemptions where restaurant_id = p_restaurant)
      or exists (select 1 from public.subscriptions where restaurant_id = p_restaurant)) then
    raise exception 'This coupon is only for new restaurants';
  end if;
  return c;
end $$;

