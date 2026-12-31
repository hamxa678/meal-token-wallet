// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

// Runs the real database migrations in an in-memory Postgres, with a minimal stand-in for sign-in.
const MIGRATIONS = path.resolve(__dirname, "../../drizzle/migrations");

const db = new PGlite();
const id = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const RAJ = id(1), ALESSIA = id(2), MATTEO = id(3), MARCO_OWNER = id(10), KEBAB_OWNER = id(11);
let marco: string, kebab: string, pizza: string;

async function as<T = any>(user: string, sql: string, params: unknown[] = []): Promise<T[]> {
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user]);
  await db.exec("set role authenticated");
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec("reset role");
  }
}
const one = async <T = any>(user: string, sql: string, params: unknown[] = []) => (await as<T>(user, sql, params))[0];
const italianTime = (hhmm: string, day = "2026-06-10") =>
  db.exec(`create or replace function public.app_now() returns timestamptz language sql stable as $$ select timestamp '${day} ${hhmm}' at time zone 'Europe/Rome' $$`);
const balance = async (student: string, restaurant: string) =>
  Number((await db.query<{ b: string }>("select public._balance($1, $2) b", [student, restaurant])).rows[0].b);
const signUp = (uid: string, email: string, meta: object, confirmed = true) =>
  db.query("insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values ($1, $2, $3, $4)", [uid, email, confirmed ? new Date().toISOString() : null, meta]);
const redeem = (owner: string, student: string, type: string, amount: number) =>
  one(owner, "select public.log_redemption(null, $1, $2, $3, true) as id", [student, type, amount]);
const deposit = async (student: string, owner: string, restaurant: string) => {
  const { request_card } = await one(student, "select public.request_card($1)", [restaurant]);
  await as(owner, "select public.respond_card_request($1, true)", [request_card]);
};

beforeAll(async () => {
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    create publication supabase_realtime;
  `);
  for (const file of readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(readFileSync(path.join(MIGRATIONS, file), "utf8"));
  }
  for (const [uid, first, code] of [[RAJ, "Raj", "MAT-1"], [ALESSIA, "Alessia", "MAT-2"], [MATTEO, "Matteo", "MAT-3"]]) {
    await signUp(uid, `${first}@studio.it`, { account_type: "student", first_name: first, last_name: "Test", university: "Bologna", student_code: code, course: "CS" });
  }
  for (const [uid, name] of [[MARCO_OWNER, "Marco"], [KEBAB_OWNER, "Kebab"]]) {
    await signUp(uid, `${name}@food.it`, { account_type: "restaurant", restaurant_name: name, owner_name: "Owner", address: "Via 1", city: "Bologna", cuisine: "Italian" });
  }
  marco = (await db.query<{ id: string }>("select id from restaurants where owner_id = $1", [MARCO_OWNER])).rows[0].id;
  kebab = (await db.query<{ id: string }>("select id from restaurants where owner_id = $1", [KEBAB_OWNER])).rows[0].id;
  await db.query("update restaurant_details set subscription_status='trial', trial_ends_at='2099-01-01' where restaurant_id=any($1)", [[marco,kebab]]);
  pizza = (await one(MARCO_OWNER, "insert into menu_items (restaurant_id, name, price, category) values ($1, 'Pizza', 9, 'Pizza') returning id", [marco])).id;
  await italianTime("12:00");
  await deposit(RAJ, MARCO_OWNER, marco);
}, 60_000);

describe("money and token rules", () => {
  it("redeems each of lunch and dinner only once a day, across all restaurants", async () => {
    await redeem(MARCO_OWNER, RAJ, "lunch", 4.3);
    await expect(redeem(MARCO_OWNER, RAJ, "lunch", 4.3)).rejects.toThrow(/already been redeemed/);
    await redeem(MARCO_OWNER, RAJ, "dinner", 11.8);
    await expect(one(RAJ, "select public.create_welfare_request($1)", [kebab])).rejects.toThrow(/already redeemed/);
    expect(await balance(RAJ, marco)).toBeCloseTo(16.1);
  });

  it("only lets a restaurant holding the card redeem at the POS", async () => {
    await expect(redeem(KEBAB_OWNER, RAJ, "lunch", 4.3)).rejects.toThrow(/card is not with you/);
  });

  it("accepts 360 Welfare requests only in meal windows", async () => {
    for (const time of ["10:59", "15:00", "17:59", "21:00"]) {
      await italianTime(time);
      await expect(one(ALESSIA, "select public.create_welfare_request($1)", [kebab])).rejects.toThrow(/lunch or dinner windows/);
    }
    await italianTime("12:00");
  });

  it("uses the token windows saved by an admin", async () => {
    const ADMIN = id(31);
    await db.query("insert into auth.users (id, email) values ($1, 'windows@platform.it')", [ADMIN]);
    await db.query("insert into user_roles (user_id, role) values ($1, 'admin')", [ADMIN]);
    try {
      await as(ADMIN, "update platform_settings set lunch_starts_at='12:30', lunch_ends_at='14:30', dinner_starts_at='19:00', dinner_ends_at='22:00' where id = true");
      for (const [time, expected] of [["12:29", null], ["12:30", "lunch"], ["14:29", "lunch"], ["14:30", null], ["19:00", "dinner"], ["21:59", "dinner"], ["22:00", null]] as const) {
        await italianTime(time);
        expect((await one(MATTEO, "select public.meal_window() as window")).window).toBe(expected);
      }
      await expect(as(ADMIN, "update platform_settings set lunch_ends_at='12:00' where id = true")).rejects.toThrow(/platform_settings_lunch_window_check/);
    } finally {
      await db.query("update platform_settings set lunch_starts_at='11:00', lunch_ends_at='15:00', dinner_starts_at='18:00', dinner_ends_at='21:00' where id = true");
      await db.query("delete from user_roles where user_id = $1", [ADMIN]);
      await italianTime("12:00");
    }
  });

  it("lets the restaurant confirm a welfare code after the minute is over", async () => {
    const { create_welfare_request: req } = await one(ALESSIA, "select public.create_welfare_request($1)", [kebab]);
    await as(KEBAB_OWNER, "select public.respond_welfare_request($1, true)", [req]);
    await as(ALESSIA, "select public.send_welfare_code($1, 'WF1234')", [req]);
    await italianTime("12:05");
    expect(await balance(ALESSIA, kebab)).toBe(0);
    await as(KEBAB_OWNER, "select public.resolve_welfare_request($1, true)", [req]);
    expect(await balance(ALESSIA, kebab)).toBeCloseTo(4.3);
  });

  it("keeps a gift at the same restaurant and never exceeds the sender's credit", async () => {
    await expect(one(RAJ, "select public.send_gift($1, $2, 5)", [MATTEO, kebab])).rejects.toThrow(/Not enough credit/);
    await as(RAJ, "select public.send_gift($1, $2, 6.10)", [MATTEO, marco]);
    expect(await balance(MATTEO, marco)).toBeCloseTo(6.1);
    expect(await balance(MATTEO, kebab)).toBe(0);
    expect(await balance(RAJ, marco)).toBeCloseTo(10);
  });

  it("splits a bill equally, only after the friend accepts", async () => {
    const { create_order_invite: inv } = await one(RAJ, "select public.create_order_invite('split', $1, $2, 4.5)", [MATTEO, marco]);
    const order = "select public.place_order($1, $2, $3) r";
    const items = JSON.stringify([{ id: pizza, qty: 1 }]);
    await expect(one(RAJ, order, [marco, items, [inv]])).rejects.toThrow(/accept first/);
    await as(MATTEO, "select public.respond_order_invite($1, true)", [inv]);
    await one(RAJ, order, [marco, items, [inv]]);
    expect(await balance(RAJ, marco)).toBeCloseTo(5.5);
    expect(await balance(MATTEO, marco)).toBeCloseTo(1.6);
    await expect(one(RAJ, order, [marco, items, [inv]])).rejects.toThrow(/accept first/);
    expect(await balance(MATTEO, marco)).toBeCloseTo(1.6);
  });

  it("pays the buddy tip in that restaurant's credit once the order is handed over", async () => {
    await italianTime("12:00", "2026-06-11");
    await redeem(MARCO_OWNER, RAJ, "dinner", 11.8);
    const { create_order_invite: inv } = await one(RAJ, "select public.create_order_invite('buddy', $1, $2)", [ALESSIA, marco]);
    await as(ALESSIA, "select public.respond_order_invite($1, true)", [inv]);
    const { r } = await one(RAJ, "select public.place_order($1, $2, '{}', $3, 2) r", [marco, JSON.stringify([{ id: pizza, qty: 1 }]), inv]);
    expect(r.buddy_code).toMatch(/^[0-9A-F]{6}$/);
    for (let i = 0; i < 2; i++) await as(MARCO_OWNER, "select public.advance_order($1)", [r.order_id]);
    expect(await balance(ALESSIA, marco)).toBe(0);
    await as(MARCO_OWNER, "select public.advance_order($1)", [r.order_id]);
    expect(await balance(ALESSIA, marco)).toBe(2);
    expect(await balance(RAJ, marco)).toBeCloseTo(6.3);
  });

  it("does not allow correcting a redemption below credit already spent", async () => {
    const { id: rid } = (await db.query<{ id: string }>("select id from redemptions where student_id = $1 and token_date = '2026-06-11'", [RAJ])).rows[0];
    await expect(one(MARCO_OWNER, "select public.log_redemption($1, $2, 'dinner', 1, true)", [rid, RAJ])).rejects.toThrow(/already been spent/);
  });

  it("cancels an active order and refunds every payer exactly once", async () => {
    await db.query("insert into ledger (student_id, restaurant_id, kind, amount, description) values ($1, $2, 'token_credit', 10, 'Cancellation test credit'), ($3, $2, 'token_credit', 10, 'Cancellation test credit')", [RAJ, marco, MATTEO]);
    const rajBefore = await balance(RAJ, marco);
    const matteoBefore = await balance(MATTEO, marco);
    const { create_order_invite: inv } = await one(RAJ, "select public.create_order_invite('split', $1, $2, 4.5)", [MATTEO, marco]);
    await as(MATTEO, "select public.respond_order_invite($1, true)", [inv]);
    const { r } = await one(RAJ, "select public.place_order($1, $2, $3) r", [marco, JSON.stringify([{ id: pizza, qty: 1 }]), [inv]]);

    await expect(one(KEBAB_OWNER, "select public.cancel_order($1)", [r.order_id])).rejects.toThrow(/Order not found/);
    await as(MARCO_OWNER, "select public.cancel_order($1)", [r.order_id]);
    expect(await balance(RAJ, marco)).toBeCloseTo(rajBefore);
    expect(await balance(MATTEO, marco)).toBeCloseTo(matteoBefore);
    const refunds = (await db.query<{ amount: string }>("select amount from ledger where order_id = $1 and kind = 'order_refund'", [r.order_id])).rows;
    expect(refunds).toHaveLength(2);
    expect(refunds.reduce((sum, row) => sum + Number(row.amount), 0)).toBeCloseTo(9);
    expect((await one(RAJ, "select status from orders where id = $1", [r.order_id])).status).toBe("cancelled");
    await expect(one(MARCO_OWNER, "select public.cancel_order($1)", [r.order_id])).rejects.toThrow(/Only active orders/);
    await expect(one(MARCO_OWNER, "select public.advance_order($1)", [r.order_id])).rejects.toThrow(/has been cancelled/);
  });

  it("does not cancel a completed order", async () => {
    const completed = (await db.query<{ id: string }>("select id from orders where restaurant_id = $1 and status = 'completed' order by created_at desc limit 1", [marco])).rows[0];
    await expect(one(MARCO_OWNER, "select public.cancel_order($1)", [completed.id])).rejects.toThrow(/Only active orders/);
  });

  it("moves a card only when both restaurants accept the swap", async () => {
    await deposit(RAJ, KEBAB_OWNER, kebab);
    const { request_card: req } = await one(RAJ, "select public.request_card($1, $2)", [kebab, marco]);
    const active = async () => (await as(RAJ, "select restaurant_id from card_placements where active order by 1")).map((r) => r.restaurant_id);
    await as(KEBAB_OWNER, "select public.respond_card_request($1, true)", [req]);
    expect(await active()).toContain(marco);
    await as(MARCO_OWNER, "select public.respond_card_request($1, true)", [req]);
    expect(await active()).toEqual([kebab]);
  });

  it("gives NEWUSER one free month, to new restaurants only, once", async () => {
    await db.query("update restaurant_details set subscription_status='none', trial_ends_at=null where restaurant_id=any($1)", [[marco,kebab]]);
    const { r } = await one(MARCO_OWNER, "select public.subscribe('professional', 'newuser') r");
    expect(r).toMatchObject({ status: "trial", amount_due: 0 });
    expect(r.trial_ends_at.startsWith("2026-07-11")).toBe(true);
    await expect(one(MARCO_OWNER, "select public.subscribe('starter', 'NEWUSER') r")).rejects.toThrow(/already used/);
    const paid = await one(KEBAB_OWNER, "select public.subscribe('starter') r");
    expect(paid.r).toMatchObject({ status: "pending_payment", amount_due: 29 });
  });
});

describe("access rules", () => {
  it("hides other students' money and blocks direct writes", async () => {
    expect((await as(MATTEO, "select * from ledger where student_id <> $1", [MATTEO])).length).toBe(0);
    expect((await as(MATTEO, "select * from students")).map((s) => s.id)).toEqual([MATTEO]);
    await expect(as(MATTEO, "insert into ledger (student_id, restaurant_id, kind, amount, description) values ($1, $2, 'gift_received', 100, 'x')", [MATTEO, marco])).rejects.toThrow(/permission denied/);
    await expect(as(MATTEO, "select public._transfer($1, $2, $3, 1)", [RAJ, MATTEO, marco])).rejects.toThrow(/permission denied/);
    await as(MATTEO, "update students set status = 'active' where id = $1", [RAJ]);
    await as(MARCO_OWNER, "update restaurants set status = 'suspended'");
    expect((await db.query("select * from restaurants where status <> 'active'")).rows.length).toBe(0);
  });

  it("shows a suspended restaurant only to its owner and the admin", async () => {
    const ADMIN = id(30);
    await db.query("insert into auth.users (id, email) values ($1, 'viewer@platform.it')", [ADMIN]);
    await db.query("insert into user_roles (user_id, role) values ($1, 'admin')", [ADMIN]);
    const seenBy = async (user: string) => (await as<{ id: string }>(user, "select id from restaurants")).map((r) => r.id);

    await db.query("update restaurants set status = 'suspended' where id = $1", [kebab]);
    try {
      expect(await seenBy(RAJ)).toContain(marco);
      expect(await seenBy(RAJ)).not.toContain(kebab);
      expect(await seenBy(MARCO_OWNER)).not.toContain(kebab);
      expect(await seenBy(KEBAB_OWNER)).toContain(kebab);
      expect(await seenBy(ADMIN)).toContain(kebab);
    } finally {
      await db.query("update restaurants set status = 'active' where id = $1", [kebab]);
      await db.query("delete from user_roles where user_id = $1", [ADMIN]);
    }
  });

  it("makes only an invited, confirmed email an admin", async () => {
    await db.exec("insert into admin_invites values ('boss@platform.it')");
    await signUp(id(20), "intruder@x.it", { account_type: "admin" });
    await signUp(id(21), "Boss@platform.it", { account_type: "admin" }, false);
    const admins = async () => (await db.query<{ user_id: string }>("select user_id from user_roles where role = 'admin'")).rows.map((r) => r.user_id);
    expect(await admins()).toEqual([]);
    await db.query("update auth.users set email_confirmed_at = now() where id = $1", [id(21)]);
    expect(await admins()).toEqual([id(21)]);
  });
});

describe("subscription payment access", () => {
  it("requires paid or free-month access for restaurant writes", async () => {
    await expect(as(KEBAB_OWNER, "insert into menu_items (restaurant_id,name,price,category) values ($1,'Test',1,'Food')", [kebab])).rejects.toThrow(/row-level security/);
    await expect(redeem(KEBAB_OWNER, RAJ, "lunch", 4.3)).rejects.toThrow(/Choose a subscription/);
  });
  it("does not let a restaurant insert its own paid subscription", async () => {
    await expect(as(KEBAB_OWNER, "insert into subscriptions (user_id,restaurant_id,paddle_subscription_id,paddle_customer_id,plan,price_id,product_id,status,environment,source_updated_at) values ($1,$2,'fake','fake','starter','fake','fake','active','live',now())", [KEBAB_OWNER,kebab])).rejects.toThrow(/permission denied/);
    await expect(as(KEBAB_OWNER, "select apply_paid_subscription(gen_random_uuid(), '{}'::jsonb)")).rejects.toThrow(/permission denied/);
  });
  it("keeps test subscriptions separate, and ends access immediately on cancellation", async () => {
    const { id: intent } = (await one(KEBAB_OWNER, "select * from begin_paid_checkout('starter','sandbox')"));
    const payload = { subscription_id: "sub_test", customer_id: "ctm_test", plan: "starter", price_id: "restaurant_starter_monthly", product_id: "restaurant_starter", status: "active", period_end: "2099-01-01", updated_at: "2026-01-01" };
    await db.query("select apply_paid_subscription($1,$2)", [intent,JSON.stringify(payload)]);
    expect((await one(KEBAB_OWNER,"select can_manage_restaurant() allowed")).allowed).toBe(false);
    const { id: live } = (await one(KEBAB_OWNER, "select * from begin_paid_checkout('starter','live')"));
    await db.query("select apply_paid_subscription($1,$2)", [live,JSON.stringify({...payload,subscription_id:'sub_live'})]);
    expect((await one(KEBAB_OWNER,"select can_manage_restaurant() allowed")).allowed).toBe(true);
    await db.query("select apply_paid_subscription($1,$2)", [live,JSON.stringify({...payload,subscription_id:'sub_live',status:'canceled',updated_at:'2026-01-02'})]);
    expect((await one(KEBAB_OWNER,"select can_manage_restaurant() allowed")).allowed).toBe(false);
    await expect(one(KEBAB_OWNER,"select check_coupon('NEWUSER')")).rejects.toThrow(/only for new restaurants/);
    // A late notification cannot roll cancellation backwards.
    await db.query("select apply_paid_subscription($1,$2)", [live,JSON.stringify({...payload,subscription_id:'sub_live'})]);
    expect((await one(KEBAB_OWNER,"select can_manage_restaurant() allowed")).allowed).toBe(false);
  });
});
