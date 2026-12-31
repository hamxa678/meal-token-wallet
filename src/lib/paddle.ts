import { supabase } from '@/integrations/supabase/client';
const clientToken = import.meta.env.VITE_PAYMENTS_CLIENT_TOKEN;
interface PaddleClient {
  Environment: { set: (env: 'sandbox' | 'production') => void };
  Initialize: (args: { token: string; eventCallback?: (event: { name: string }) => void }) => void;
  Checkout: { open: (args: { transactionId: string; settings: { displayMode: string; successUrl: string; allowLogout: boolean } }) => void };
}
declare global { interface Window { Paddle: PaddleClient } }
export const getPaddleEnvironment = (): 'sandbox' | 'live' => clientToken?.startsWith('test_') ? 'sandbox' : 'live';
let ready: Promise<void> | undefined;
export function initializePaddle() {
  if (!clientToken) return Promise.reject(new Error('Payments are not configured yet'));
  ready ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    script.onload = () => {
      window.Paddle.Environment.set(getPaddleEnvironment() === 'sandbox' ? 'sandbox' : 'production');
      window.Paddle.Initialize({ token: clientToken, eventCallback: (event) => {
        document.dispatchEvent(new CustomEvent('payment-checkout-event', { detail: event.name }));
      } });
      resolve();
    };
    script.onerror = () => { ready = undefined; reject(new Error('Could not load checkout. Check your connection.')); };
    document.head.appendChild(script);
  });
  return ready;
}
export async function openPlanCheckout(plan: string, coupon?: string) {
  await initializePaddle();
  const { data, error } = await supabase.functions.invoke('restaurant-checkout', { body: { plan, coupon, environment: getPaddleEnvironment() } });
  if (error) {
    const body = await (error as { context?: Response }).context?.json().catch(() => null);
    throw new Error(body?.error ?? 'Could not start checkout');
  }
  window.Paddle.Checkout.open({ transactionId: data.transactionId, settings: {
    displayMode: 'overlay', successUrl: `${window.location.origin}/r/subscription?checkout=success`, allowLogout: false,
  }});
}
