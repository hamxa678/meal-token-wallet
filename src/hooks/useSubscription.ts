import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { getPaddleEnvironment } from '@/lib/paddle';
import { must } from '@/lib/platform';
export function useSubscription() {
  const { session } = useAuth();
  const id = session?.user.id;
  const environment = getPaddleEnvironment();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['subscription', id, environment], enabled: !!id,
    queryFn: () => must(supabase.from('subscriptions').select('*').eq('user_id',id!).eq('environment',environment)
      .order('created_at',{ascending:false}).limit(1).maybeSingle()),
  });
  useEffect(() => {
    if (!id) return;
    const refresh = () => queryClient.invalidateQueries({queryKey:['subscription',id,environment]});
    const channel = supabase.channel(`subscription-${id}-${Math.random()}`).on('postgres_changes',
      {event:'*',schema:'public',table:'subscriptions',filter:`user_id=eq.${id}`}, refresh).subscribe();
    return () => { supabase.removeChannel(channel); };
  },[id,environment,queryClient]);
  const active = !!query.data && ['active','trialing','past_due'].includes(query.data.status) && !query.data.cancel_at_period_end
    && (query.data.current_period_end ? Date.parse(query.data.current_period_end)>Date.now() : query.data.status!=='canceled');
  return {...query,active,environment};
}
