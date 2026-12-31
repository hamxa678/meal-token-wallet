// Reads the student name and ID from a photo of a student debit card. The photo is not stored.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { GatewayError, streamResponse } from "npm:@lovable.dev/ai-gateway@0.4.1";
import { z } from "npm:zod@3";
import type {} from "../_shared/ai-gateway/models.d.ts";

const Body = z.object({ image: z.string().startsWith("data:image/jpeg;base64,").max(4_000_000) });
const Card = z.object({ name: z.string(), student_id: z.string() });

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return reply({ error: "Unauthorized" }, 401);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: claims, error } = await db.auth.getClaims(auth.slice(7));
  if (error || !claims?.claims) return reply({ error: "Unauthorized" }, 401);
  // Only restaurants scan cards; RLS lets each user read only their own restaurant id.
  const { data: restaurantId } = await db.rpc("my_restaurant_id");
  if (!restaurantId) return reply({ error: "Only restaurant accounts can scan cards" }, 403);
  const { data: allowed } = await db.rpc("can_manage_restaurant");
  if (!allowed) return reply({ error: "Choose a subscription or start your free month before scanning" }, 403);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return reply({ error: "Send one card photo" }, 400);

  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: "This is a photo of a university student card. Return only the cardholder's full name and the student ID / matricola printed on it. Never return card numbers, expiry dates or security codes. Use an empty string for anything you cannot read clearly.",
            },
            { type: "input_image", image_url: parsed.data.image, detail: "high" },
          ],
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "student_card",
          strict: true,
          schema: {
            type: "object",
            properties: { name: { type: "string" }, student_id: { type: "string" } },
            required: ["name", "student_id"],
            additionalProperties: false,
          },
        },
      },
      store: false,
    });

    let out = "";
    let completed = false;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") out += event.delta;
      if (event.type === "response.completed") completed = true;
    }
    if (!completed) return reply({ error: "The card could not be read" }, 502);
    return reply(Card.parse(JSON.parse(out)));
  } catch (e) {
    console.error("scan-card failed", e instanceof GatewayError ? { code: e.code, status: e.httpStatus } : e);
    const status = e instanceof GatewayError ? e.httpStatus : undefined;
    if (status === 402) return reply({ error: "AI credits have run out for this workspace" }, 402);
    if (status === 429) return reply({ error: "Too many scans right now, try again shortly" }, 429);
    return reply({ error: "The card could not be read" }, 502);
  }
});
