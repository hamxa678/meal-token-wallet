alter policy "read restaurants" on public.restaurants
  using (status = 'active' or owner_id = (select auth.uid()) or (select public.is_admin()));
