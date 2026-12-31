import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
export { corsHeaders };
export const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
export function adminClient() { return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!); }
export async function restaurantAuth(req: Request) {
  const auth = req.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) throw new Error('Unauthorized');
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
  const { data, error } = await db.auth.getClaims(auth.slice(7));
  if (error || !data?.claims) throw new Error('Unauthorized');
  const { data: restaurant, error: restaurantError } = await db.from('restaurants').select('*').eq('owner_id', data.claims.sub).single();
  if (restaurantError || restaurant.status !== 'active') throw new Error('Restaurant account required');
  return { db, userId: data.claims.sub, restaurant };
}
