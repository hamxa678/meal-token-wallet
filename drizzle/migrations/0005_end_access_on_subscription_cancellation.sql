create or replace function public.restaurant_has_access(p_id uuid) returns boolean language sql stable security definer set search_path = public as $$
select case
 when exists(select 1 from public.subscriptions where restaurant_id=p_id and environment='live'
   and (status='canceled' or cancel_at_period_end)
   and id=(select id from public.subscriptions where restaurant_id=p_id and environment='live' order by created_at desc,id desc limit 1)) then false
 else exists(select 1 from public.restaurant_details where restaurant_id=p_id and subscription_status='trial' and trial_ends_at>now())
   or exists(select 1 from public.subscriptions where restaurant_id=p_id and environment='live'
     and status in ('active','trialing','past_due') and not cancel_at_period_end and (current_period_end is null or current_period_end>now()))
 end
$$;
