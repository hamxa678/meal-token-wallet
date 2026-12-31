import { z } from 'npm:zod@4.6.6';
import { verifyWebhook, getPaddleClient } from '../_shared/paddle.ts';
import { adminClient, reply, corsHeaders } from '../_shared/payment-auth.ts';
const Env = z.enum(['sandbox', 'live']);
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  const parsed = Env.safeParse(new URL(req.url).searchParams.get('env'));
  if (!parsed.success) return reply({ error: 'Invalid environment' }, 400);
  let event;
  try { event = await verifyWebhook(req, parsed.data); }
  catch { return reply({ error: 'Invalid webhook signature' }, 401); }
  try {
    if (!event.eventType.startsWith('subscription.')) return reply({ received: true });
    const { id } = z.object({ id: z.string().startsWith('sub_') }).parse(event.data);
    // Fetch current provider state: late or replayed notifications never roll entitlement backwards.
    const subscription = await getPaddleClient(parsed.data).subscriptions.get(id);
    const custom = z.object({ userId: z.string().uuid(), billingIntent: z.string().uuid() }).safeParse(subscription.customData);
    if (!custom.success) return reply({ received: true });
    const db = adminClient();
    const { data: intent, error } = await db.from('billing_intents').select('*').eq('id', custom.data.billingIntent).eq('environment', parsed.data).single();
    if (error || intent.user_id !== custom.data.userId) return reply({ received: true });
    // Only the transaction issued by our authenticated checkout may create this subscription.
    const { data: existing } = await db.from('subscriptions').select('user_id').eq('paddle_subscription_id', id).eq('environment', parsed.data).maybeSingle();
    if (existing) {
      if (existing.user_id !== intent.user_id) return reply({ received: true });
    } else {
      const created = z.object({ transactionId: z.string() }).safeParse(event.data);
      if (!created.success || created.data.transactionId !== intent.transaction_id) return reply({ received: true });
    }
    const item = subscription.items[0];
    const price = item?.price.importMeta?.externalId;
    const product = item?.product.importMeta?.externalId;
    const plan = ['starter','professional','enterprise'].find((p) => price === `restaurant_${p}_monthly` && product === `restaurant_${p}`);
    if (!plan || item.quantity !== 1) return reply({ received: true });
    const { error: updateError } = await db.rpc('apply_paid_subscription', { p_intent: intent.id, p_data: {
      subscription_id: id, customer_id: subscription.customerId, plan, price_id: price, product_id: product,
      status: subscription.status, period_end: subscription.currentBillingPeriod?.endsAt ?? null,
      cancel_at_period_end: subscription.scheduledChange?.action === 'cancel', updated_at: subscription.updatedAt,
    }});
    if (updateError) throw updateError;
    return reply({ received: true });
  } catch {
    console.error('Could not apply verified subscription event');
    return reply({ error: 'Could not update subscription' }, 500);
  }
});
