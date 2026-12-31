import { Environment, Paddle } from 'npm:@paddle/paddle-node-sdk@3.13.0';
export type PaddleEnv = 'sandbox' | 'live';
const getEnv = (key: string) => {
  const value = Deno.env.get(key);
  if (!value) throw new Error(`${key} is not configured`);
  return value;
};
const GATEWAY = 'https://connector-gateway.lovable.dev/paddle';
const connectionKey = (env: PaddleEnv) => getEnv(env === 'sandbox' ? 'PADDLE_SANDBOX_API_KEY' : 'PADDLE_LIVE_API_KEY');
export function getPaddleClient(env: PaddleEnv) {
  const key = connectionKey(env);
  return new Paddle(key, {
    environment: GATEWAY as unknown as Environment,
    customHeaders: { 'X-Connection-Api-Key': key, 'Lovable-API-Key': getEnv('LOVABLE_API_KEY') },
  });
}
export function gatewayFetch(env: PaddleEnv, path: string) {
  return fetch(`${GATEWAY}${path}`, { headers: {
    'Content-Type': 'application/json', 'X-Connection-Api-Key': connectionKey(env), 'Lovable-API-Key': getEnv('LOVABLE_API_KEY'),
  }});
}
export async function verifyWebhook(req: Request, env: PaddleEnv) {
  const signature = req.headers.get('paddle-signature');
  const body = await req.text();
  if (!signature || !body) throw new Error('Missing signature');
  const secret = getEnv(env === 'sandbox' ? 'PAYMENTS_SANDBOX_WEBHOOK_SECRET' : 'PAYMENTS_LIVE_WEBHOOK_SECRET');
  return getPaddleClient(env).webhooks.unmarshal(body, secret, signature);
}
