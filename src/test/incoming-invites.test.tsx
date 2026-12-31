import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { IncomingInvites } from "@/components/IncomingInvites";
import { useLiveUpdates } from "@/hooks/useLiveUpdates";

const state = vi.hoisted(() => ({
  orders: [] as Record<string, string>[],
  watchers: [] as { filter: string; table: string; callback: (payload: unknown) => void }[],
}));

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ student: { id: "buddy" }, restaurant: null }),
}));
vi.mock("@/lib/sound", () => ({ playAlert: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      let rows = table === "orders" ? [...state.orders] : [];
      const query = {
        select: () => query,
        eq: (key: string, value: string) => { rows = rows.filter((r) => r[key] === value); return query; },
        neq: (key: string, value: string) => { rows = rows.filter((r) => r[key] !== value); return query; },
        in: (key: string, values: string[]) => { rows = rows.filter((r) => values.includes(r[key])); return query; },
        gte: () => query,
        order: () => Promise.resolve({ data: rows, error: null }),
      };
      return query;
    },
    channel: () => {
      const channel = {
        on: (_event: string, config: { filter: string; table: string }, callback: (payload: unknown) => void) => {
          state.watchers.push({ ...config, callback });
          return channel;
        },
        subscribe: (callback: (status: string) => void) => { callback("SUBSCRIBED"); return channel; },
      };
      return channel;
    },
    removeChannel: vi.fn(),
  },
}));

function PickupMessages() {
  useLiveUpdates("student");
  return <IncomingInvites />;
}

function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><PickupMessages /></QueryClientProvider>);
  return client;
}

afterEach(() => {
  cleanup();
  state.orders = [];
  state.watchers = [];
});

describe("buddy pickup messages", () => {
  it("shows only new, preparing and ready deliveries, never cancelled or completed orders", async () => {
    state.orders = ["new", "preparing", "ready", "cancelled", "completed"].map((status) => ({
      id: status, status, buddy_id: "buddy", student_name: status, buddy_code: `code-${status}`,
    }));
    state.orders.push({ id: "other", status: "new", buddy_id: "someone-else", student_name: "Other", buddy_code: "other-code" });
    const client = mount();
    await screen.findByText("code-ready");
    expect(screen.getByText("code-new")).toBeVisible();
    expect(screen.getByText("code-preparing")).toBeVisible();
    expect(screen.queryByText("code-cancelled")).not.toBeInTheDocument();
    expect(screen.queryByText("code-completed")).not.toBeInTheDocument();
    expect(screen.queryByText("other-code")).not.toBeInTheDocument();
    client.clear();
  });

  it.each(["cancelled", "completed"])("removes the pickup message after a live %s update without reloading", async (status) => {
    state.orders = [{ id: "order", status: "ready", buddy_id: "buddy", student_name: "Hamza Khan", buddy_code: "91336D" }];
    const client = mount();
    await screen.findByText("91336D");
    state.orders[0] = { ...state.orders[0], status };
    const watcher = state.watchers.find((w) => w.table === "orders" && w.filter === "buddy_id=eq.buddy");
    expect(watcher).toBeDefined();
    watcher!.callback({ new: state.orders[0] });
    await waitFor(() => expect(screen.queryByText("91336D")).not.toBeInTheDocument());
    expect(screen.queryByText(/Pick up Hamza Khan's order/)).not.toBeInTheDocument();
    client.clear();
  });
});