import { supabase } from "@/integrations/supabase/client";

/** Unwraps a backend response, throwing its message so callers can show it. */
export async function must<T>(query: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}

export async function scanCard(image: string): Promise<{ name: string; student_id: string }> {
  const { data, error } = await supabase.functions.invoke("scan-card", { body: { image } });
  if (error) {
    const body = await (error as { context?: Response }).context?.json?.().catch(() => null);
    throw new Error(body?.error ?? "The card could not be read");
  }
  return data;
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong");

export const euro = (n: number) => `€${Number(n).toFixed(2)}`;

export const capitalize = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export const initials = (name: string) =>
  name.split(" ").filter(Boolean).map((w) => w[0]).join("").toUpperCase().slice(0, 2);

export function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatWhen(iso: string) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const today = new Date();
  const yesterday = new Date(Date.now() - 86_400_000);
  if (d.toDateString() === today.toDateString()) return `Today, ${time}`;
  if (d.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${time}`;
}

function romeParts() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return { date: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")), minute: Number(get("minute")) };
}

/** Today's date in Italy, matching how the backend stores token days. */
export const italianToday = () => romeParts().date;

export type MealType = "lunch" | "dinner";
export type MealWindowTimes = { start: string; end: string };
export type MealWindows = Record<MealType, MealWindowTimes>;

export const DEFAULT_MEAL_WINDOWS: MealWindows = {
  lunch: { start: "11:00", end: "15:00" },
  dinner: { start: "18:00", end: "21:00" },
};

type SettingsWithMealWindows = {
  lunch_starts_at?: string | null;
  lunch_ends_at?: string | null;
  dinner_starts_at?: string | null;
  dinner_ends_at?: string | null;
};

const settingTime = (value: string | null | undefined, fallback: string) => value?.slice(0, 5) || fallback;

export function mealWindowsFromSettings(settings?: SettingsWithMealWindows | null): MealWindows {
  return {
    lunch: {
      start: settingTime(settings?.lunch_starts_at, DEFAULT_MEAL_WINDOWS.lunch.start),
      end: settingTime(settings?.lunch_ends_at, DEFAULT_MEAL_WINDOWS.lunch.end),
    },
    dinner: {
      start: settingTime(settings?.dinner_starts_at, DEFAULT_MEAL_WINDOWS.dinner.start),
      end: settingTime(settings?.dinner_ends_at, DEFAULT_MEAL_WINDOWS.dinner.end),
    },
  };
}

const minutes = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

export function mealWindow(windows: MealWindows = DEFAULT_MEAL_WINDOWS): MealType | null {
  const { hour, minute } = romeParts();
  const now = hour * 60 + minute;
  if (now >= minutes(windows.lunch.start) && now < minutes(windows.lunch.end)) return "lunch";
  if (now >= minutes(windows.dinner.start) && now < minutes(windows.dinner.end)) return "dinner";
  return null;
}

export type TokenStatus = "active" | "pending" | "expired" | "used";

export function tokenStatus(type: MealType, used: boolean, windows: MealWindows = DEFAULT_MEAL_WINDOWS): TokenStatus {
  if (used) return "used";
  const { start, end } = windows[type];
  const { hour, minute } = romeParts();
  const now = hour * 60 + minute;
  return now < minutes(start) ? "pending" : now < minutes(end) ? "active" : "expired";
}

export const formatMealWindow = (window: MealWindowTimes) => `${window.start} – ${window.end}`;

const COVER = "?w=600&h=400&fit=crop";
const covers: Record<string, string> = {
  italian: "photo-1555396273-367ea4eb4db5",
  turkish: "photo-1561651188-d207bbec4ec3",
  japanese: "photo-1579871494447-9811cf80d66c",
  american: "photo-1466978913421-dad2ebd01d17",
  indian: "photo-1517248135467-4c7edcad34c4",
};

/** A stock cover photo by cuisine; restaurants don't upload their own. */
export const coverImage = (cuisine: string) =>
  `https://images.unsplash.com/${covers[cuisine.toLowerCase()] ?? "photo-1514933651103-005eec06c04b"}${COVER}`;
