import { z } from 'npm:zod@4.6.6';
import { restaurantAuth, adminClient, reply, corsHeaders } from '../_shared/payment-auth.ts';
import { getPaddleClient, gatewayFetch } from '../_shared/paddle.ts';
const Body = z.object({
  plan: z.enum(['starter','professional','enterprise']), environment: z.enum(['sandbox','live']), coupon: z.string().max(30).optional(),
});
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  try {
    const { db, userId } = await restaurantAuth(req);
    const body = Body.parse(await req.json());
    const { data: intent, error } = await db.rpc('begin_paid_checkout', { p_plan: body.plan, p_environment: body.environment, p_coupon: body.coupon });
    if (error) return reply({ error: error.message }, 400);
    const priceResponse = await gatewayFetch(body.environment, `/prices?external_id=restaurant_${body.plan}_monthly`);
    const prices = await priceResponse.json();
    const priceId = prices.data?.[0]?.id;
    if (!priceId) throw new Error('Plan price is not available yet');
    const transaction = await getPaddleClient(body.environment).transactions.create({
      items: [{ priceId, quantity: 1 }],
      collectionMode: 'automatic',
      customData: { userId, billingIntent: intent.id },
      ...(intent.discount_percent > 0 ? { discount: { type: 'percentage' as const, amount: String(intent.discount_percent), description: 'Restaurant coupon', recur: false } } : {}),
    });
    const { error: writeError } = await adminClient().from('billing_intents').update({ transaction_id: transaction.id }).eq('id', intent.id);
    if (writeError) throw writeError;
    return reply({ transactionId: transaction.id });
  } catch (e) {
    return reply({ error: e instanceof Error ? e.message : 'Could not start checkout' }, e instanceof Error && e.message === 'Unauthorized' ? 401 : 400);
  }
});
