import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Gift, Send, ArrowRight, QrCode, UserPlus, X, Check, XCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useData";
import { StudentPicker, type Friend } from "@/components/StudentPicker";
import { errorMessage, initials, must } from "@/lib/platform";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";

type Tab = "send" | "request";

export default function GiftPage() {
  const [tab, setTab] = useState<Tab>("send");

  const { student } = useAuth();
  const queryClient = useQueryClient();
  const { restaurants, credited } = useWallet();
  const [params] = useSearchParams();
  const linkedRequest = params.get("request");

  // Send state
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<string | null>(null);
  const [amount, setAmount] = useState("");

  // Request state
  const [requestFriend, setRequestFriend] = useState<Friend | null>(null);
  const [requestRestaurant, setRequestRestaurant] = useState<string | null>(null);
  const [requestAmount, setRequestAmount] = useState("");
  const [qrData, setQrData] = useState<string | null>(null);

  const { data: incomingRequests = [] } = useQuery({
    queryKey: ["gift-requests", student?.id],
    enabled: !!student,
    queryFn: async () =>
      (await must(
        supabase.from("gift_requests").select("*").eq("payer_id", student!.id).eq("status", "pending").order("created_at", { ascending: false }).limit(20),
      )) ?? [],
  });

  const sendable = credited.filter((r) => r.creditBalance > 0);
  const selectedRest = sendable.find((r) => r.id === selectedRestaurant);
  const maxSendable = selectedRest ? selectedRest.creditBalance : 0;

  const action = useMutation({
    mutationFn: async (run: () => Promise<void>) => run(),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries(),
  });

  const handleSend = () => {
    if (!selectedFriend || !selectedRest || !amount) return;
    const val = parseFloat(amount);
    if (val > maxSendable) {
      toast.error(`Insufficient balance at ${selectedRest.name}`);
      return;
    }
    action.mutate(async () => {
      await must(supabase.rpc("send_gift", { p_recipient: selectedFriend.id, p_restaurant: selectedRest.id, p_amount: val }));
      toast.success(`€${val.toFixed(2)} sent to ${selectedFriend.full_name} for ${selectedRest.name}`);
      setSelectedFriend(null);
      setSelectedRestaurant(null);
      setAmount("");
    });
  };

  const handleGenerateQR = () => {
    if (!requestFriend || !requestRestaurant || !requestAmount) {
      toast.error("Fill in all fields to generate QR");
      return;
    }
    action.mutate(async () => {
      const id = await must(
        supabase.rpc("create_gift_request", { p_payer: requestFriend.id, p_restaurant: requestRestaurant, p_amount: parseFloat(requestAmount) }),
      );
      setQrData(`${window.location.origin}/gift?request=${id}`);
      toast.success("QR code generated! Share it with your friend.");
    });
  };

  const respond = (reqId: string, accept: boolean) =>
    action.mutate(async () => {
      await must(supabase.rpc("respond_gift_request", { p_id: reqId, p_accept: accept }));
      toast(accept ? "Gift request accepted!" : "Gift request declined");
    });

  const inputClass =
    "w-full rounded-xl border border-border bg-card py-2.5 px-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="min-h-screen pb-24">
      <header className="px-5 pt-12 pb-2">
        <ScrollReveal>
          <h1 className="font-display text-2xl font-bold tracking-tight">Gifts & Transfers</h1>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">
            Send or request credits tied to specific restaurants.
          </p>
        </ScrollReveal>
      </header>

      {linkedRequest && !incomingRequests.some((r) => r.id === linkedRequest) && (
        <p className="mx-5 mt-3 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
          The scanned request was already answered, or it was made for a different student.
        </p>
      )}

      {/* Incoming requests */}
      {incomingRequests.length > 0 && (
        <ScrollReveal className="px-5 pt-4" delay={60}>
          <div className="space-y-3 rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Incoming Requests</p>
            {incomingRequests.map((req) => (
              <div key={req.id} className={`flex items-center gap-3 rounded-xl ${req.id === linkedRequest ? "bg-card p-2 ring-2 ring-primary" : ""}`}>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
                  {initials(req.requester_name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{req.requester_name}</p>
                  <p className="text-xs text-muted-foreground">€{Number(req.amount).toFixed(2)} · {req.restaurant_name}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    aria-label="Accept"
                    disabled={action.isPending}
                    onClick={() => respond(req.id, true)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-token-active/15 text-token-active active:scale-90 transition-transform"
                  >
                    <Check size={16} />
                  </button>
                  <button
                    aria-label="Reject"
                    disabled={action.isPending}
                    onClick={() => respond(req.id, false)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10 text-destructive active:scale-90 transition-transform"
                  >
                    <XCircle size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      )}

      {/* Tabs */}
      <ScrollReveal className="px-5 pt-5" delay={100}>
        <div className="flex rounded-xl bg-secondary p-1">
          {(["send", "request"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setQrData(null); }}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all active:scale-[0.97] ${
                tab === t ? "bg-card shadow-sm text-foreground" : "text-muted-foreground"
              }`}
            >
              {t === "send" ? "Send Gift" : "Request Gift"}
            </button>
          ))}
        </div>
      </ScrollReveal>

      {/* ─── SEND TAB ─── */}
      {tab === "send" && (
        <>
          {/* Select restaurant first */}
          <section className="px-5 pt-5">
            <ScrollReveal delay={140}>
              <h2 className="font-display text-base font-semibold">1. Choose restaurant</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Credits are tied to the restaurant where your card is held</p>
            </ScrollReveal>
            <div className="mt-3 space-y-2">
              {sendable.length === 0 && (
                <p className="rounded-xl border border-border bg-card p-4 text-center text-sm text-muted-foreground">You don't have any credit to send yet.</p>
              )}
              {sendable.map((r, i) => (
                <ScrollReveal key={r.id} delay={180 + i * 50}>
                  <button
                    onClick={() => { setSelectedRestaurant(r.id); setAmount(""); }}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 transition-all active:scale-[0.98] ${
                      selectedRestaurant === r.id
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:border-primary/30"
                    }`}
                  >
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="font-medium text-sm truncate">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{r.cuisine}</p>
                    </div>
                    <p className="text-sm font-bold tabular-nums text-primary">€{r.creditBalance.toFixed(2)}</p>
                    {selectedRestaurant === r.id && <ArrowRight size={14} className="text-primary" />}
                  </button>
                </ScrollReveal>
              ))}
            </div>
          </section>

          {/* Select friend */}
          {selectedRestaurant && (
            <section className="px-5 pt-5">
              <ScrollReveal>
                <h2 className="font-display text-base font-semibold">2. Choose a friend</h2>
              </ScrollReveal>
              <div className="mt-3">
                {selectedFriend ? (
                  <div className="flex items-center gap-3 rounded-xl border border-primary bg-primary/5 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
                      {initials(selectedFriend.full_name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-medium text-sm">{selectedFriend.full_name}</span>
                      <p className="text-xs text-muted-foreground">{selectedFriend.student_code}</p>
                    </div>
                    <button aria-label="Change friend" onClick={() => setSelectedFriend(null)} className="text-muted-foreground"><X size={16} /></button>
                  </div>
                ) : (
                  <StudentPicker onPick={setSelectedFriend} />
                )}
              </div>
            </section>
          )}

          {/* Amount */}
          {selectedRestaurant && selectedFriend && (
            <section className="px-5 pt-5">
              <ScrollReveal>
                <h2 className="font-display text-base font-semibold">3. Enter amount</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Max €{maxSendable.toFixed(2)} from {selectedRest?.name}</p>
                <div className="mt-3 flex gap-3">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">€</span>
                    <input
                      type="number"
                      min="0.50"
                      max={maxSendable}
                      step="0.50"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      aria-label="0.00" placeholder="0.00"
                      className="w-full rounded-xl border border-border bg-card py-2.5 pl-8 pr-4 text-sm tabular-nums placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <button
                    onClick={handleSend}
                    disabled={action.isPending || !amount || parseFloat(amount) <= 0 || parseFloat(amount) > maxSendable}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors active:scale-95 disabled:opacity-40"
                  >
                    <Send size={16} />
                    Send
                  </button>
                </div>
                <div className="mt-3 flex gap-2">
                  {["2.00", "5.00", "10.00"].map((v) => (
                    <button
                      key={v}
                      onClick={() => setAmount(v)}
                      className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground active:scale-95"
                    >
                      €{v}
                    </button>
                  ))}
                </div>
              </ScrollReveal>
            </section>
          )}
        </>
      )}

      {/* ─── REQUEST TAB ─── */}
      {tab === "request" && (
        <section className="px-5 pt-5 space-y-5">
          <ScrollReveal delay={140}>
            <h2 className="font-display text-base font-semibold">Request credits from a friend</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Enter their details, pick a restaurant, and generate a QR code they can scan to accept.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={180}>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Friend's Name or Student ID</label>
            <div className="mt-2">
              {requestFriend ? (
                <div className={`${inputClass} flex items-center justify-between`}>
                  <span>{requestFriend.full_name} · {requestFriend.student_code}</span>
                  <button aria-label="Change friend" onClick={() => { setRequestFriend(null); setQrData(null); }} className="text-muted-foreground"><X size={16} /></button>
                </div>
              ) : (
                <StudentPicker onPick={setRequestFriend} />
              )}
            </div>
          </ScrollReveal>

          <ScrollReveal delay={220}>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Restaurant</label>
            <p className="text-xs text-muted-foreground mt-0.5 mb-2">Choose which restaurant the credits should be for</p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {restaurants.map((r) => (
                <button
                  key={r.id}
                  onClick={() => { setRequestRestaurant(r.id); setQrData(null); }}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2.5 transition-all active:scale-[0.98] ${
                    requestRestaurant === r.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-primary/30"
                  }`}
                >
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                  </div>
                  <span className="font-medium text-sm truncate">{r.name}</span>
                  {requestRestaurant === r.id && <ArrowRight size={14} className="ml-auto text-primary" />}
                </button>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal delay={260}>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Amount</label>
            <div className="relative mt-2">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">€</span>
              <input
                type="number"
                min="0.50"
                step="0.50"
                value={requestAmount}
                onChange={(e) => setRequestAmount(e.target.value)}
                aria-label="0.00" placeholder="0.00"
                className="w-full rounded-xl border border-border bg-card py-2.5 pl-8 pr-4 text-sm tabular-nums placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal delay={300}>
            <button
              onClick={handleGenerateQR}
              disabled={action.isPending || !requestFriend || !requestRestaurant || !requestAmount}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-lg active:scale-[0.98] transition-transform disabled:opacity-40"
            >
              <QrCode size={18} />
              Generate QR Code
            </button>
          </ScrollReveal>

          {/* QR Result */}
          {qrData && (
            <ScrollReveal>
              <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">Share this QR with your friend</p>
                <div className="rounded-xl bg-white p-4">
                  <QRCodeSVG value={qrData} size={180} level="M" />
                </div>
                <p className="mt-4 text-sm text-muted-foreground text-center text-pretty">
                  Your friend scans this code to accept or decline the gift request of{" "}
                  <span className="font-semibold text-foreground">€{parseFloat(requestAmount).toFixed(2)}</span>
                </p>
                <button
                  onClick={() => setQrData(null)}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground active:scale-95"
                >
                  <X size={14} /> Dismiss
                </button>
              </div>
            </ScrollReveal>
          )}
        </section>
      )}
    </div>
  );
}
