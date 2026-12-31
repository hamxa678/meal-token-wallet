import { z } from 'npm:zod@4.6.6';
import { restaurantAuth, reply, corsHeaders } from '../_shared/payment-auth.ts';
import { getPaddleClient } from '../_shared/paddle.ts';
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { db, userId } = await restaurantAuth(req);
    const { environment } = z.object({ environment: z.enum(['sandbox','live']) }).parse(await req.json());
    const { data: sub, error } = await db.from('subscriptions').select('*').eq('user_id',userId).eq('environment',environment).order('created_at',{ascending:false}).limit(1).single();
    if (error) throw new Error('No paid subscription found');
    const portal = await getPaddleClient(environment).customerPortalSessions.create(sub.paddle_customer_id, [sub.paddle_subscription_id]);
    return reply({ url: portal.urls.general.overview });
  } catch (e) { return reply({ error: e instanceof Error ? e.message : 'Could not open billing' }, 400); }
});
