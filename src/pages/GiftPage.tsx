import { useState } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Gift, Send, ArrowRight, QrCode, UserPlus, X, Check, XCircle } from "lucide-react";
import { myCreditedRestaurants, mockRestaurants } from "@/data/mock";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";

const friends = [
  { id: "1", name: "Alessia Rossi", initials: "AR", studentId: "S10421" },
  { id: "2", name: "Matteo Bianchi", initials: "MB", studentId: "S10587" },
  { id: "3", name: "Sofia Conti", initials: "SC", studentId: "S10302" },
  { id: "4", name: "Luca Ferrari", initials: "LF", studentId: "S10198" },
];

type Tab = "send" | "request";

// Mock incoming requests
const mockIncomingRequests = [
  { id: "req1", from: "Sofia Conti", initials: "SC", amount: 5, restaurantName: "Trattoria da Marco", date: "Today, 10:30" },
];

export default function GiftPage() {
  const [tab, setTab] = useState<Tab>("send");

  // Send state
  const [selectedFriend, setSelectedFriend] = useState<string | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<string | null>(null);
  const [amount, setAmount] = useState("");

  // Request state
  const [requestId, setRequestId] = useState("");
  const [requestRestaurant, setRequestRestaurant] = useState<string | null>(null);
  const [requestAmount, setRequestAmount] = useState("");
  const [qrData, setQrData] = useState<string | null>(null);

  const [incomingRequests, setIncomingRequests] = useState(mockIncomingRequests);

  const selectedRest = myCreditedRestaurants.find((r) => r.id === selectedRestaurant);
  const maxSendable = selectedRest ? selectedRest.creditBalance : 0;

  const handleSend = () => {
    const friend = friends.find((f) => f.id === selectedFriend);
    const rest = myCreditedRestaurants.find((r) => r.id === selectedRestaurant);
    if (!friend || !rest || !amount) return;
    const val = parseFloat(amount);
    if (val > maxSendable) {
      toast.error(`Insufficient balance at ${rest.name}`);
      return;
    }
    toast.success(`€${val.toFixed(2)} sent to ${friend.name} for ${rest.name}`);
    setSelectedFriend(null);
    setSelectedRestaurant(null);
    setAmount("");
  };

  const handleGenerateQR = () => {
    if (!requestId || !requestRestaurant || !requestAmount) {
      toast.error("Fill in all fields to generate QR");
      return;
    }
    const rest = [...myCreditedRestaurants, ...mockRestaurants].find((r) => r.id === requestRestaurant);
    const payload = JSON.stringify({
      type: "gift_request",
      from: "current_user",
      studentId: requestId,
      restaurant: rest?.name,
      restaurantId: requestRestaurant,
      amount: parseFloat(requestAmount),
    });
    setQrData(payload);
    toast.success("QR code generated! Share it with your friend.");
  };

  const handleAcceptRequest = (reqId: string) => {
    setIncomingRequests((prev) => prev.filter((r) => r.id !== reqId));
    toast.success("Gift request accepted!");
  };

  const handleRejectRequest = (reqId: string) => {
    setIncomingRequests((prev) => prev.filter((r) => r.id !== reqId));
    toast("Gift request declined");
  };

  const allRestaurants = [...myCreditedRestaurants, ...mockRestaurants.filter((r) => !myCreditedRestaurants.some((cr) => cr.id === r.id))];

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

      {/* Incoming requests */}
      {incomingRequests.length > 0 && (
        <ScrollReveal className="px-5 pt-4" delay={60}>
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">Incoming Requests</p>
            {incomingRequests.map((req) => (
              <div key={req.id} className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
                  {req.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{req.from}</p>
                  <p className="text-xs text-muted-foreground">€{req.amount.toFixed(2)} · {req.restaurantName}</p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => handleAcceptRequest(req.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-token-active/15 text-token-active active:scale-90 transition-transform"
                  >
                    <Check size={16} />
                  </button>
                  <button
                    onClick={() => handleRejectRequest(req.id)}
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
              {myCreditedRestaurants.map((r, i) => (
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
              <div className="mt-3 space-y-2">
                {friends.map((f, i) => (
                  <ScrollReveal key={f.id} delay={60 + i * 50}>
                    <button
                      onClick={() => setSelectedFriend(f.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 transition-all active:scale-[0.98] ${
                        selectedFriend === f.id
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:border-primary/30"
                      }`}
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
                        {f.initials}
                      </div>
                      <div className="text-left min-w-0">
                        <span className="font-medium text-sm">{f.name}</span>
                        <p className="text-xs text-muted-foreground">{f.studentId}</p>
                      </div>
                      {selectedFriend === f.id && <ArrowRight size={14} className="ml-auto text-primary" />}
                    </button>
                  </ScrollReveal>
                ))}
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
                      placeholder="0.00"
                      className="w-full rounded-xl border border-border bg-card py-2.5 pl-8 pr-4 text-sm tabular-nums placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <button
                    onClick={handleSend}
                    disabled={!amount || parseFloat(amount) <= 0 || parseFloat(amount) > maxSendable}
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
            <input
              type="text"
              value={requestId}
              onChange={(e) => setRequestId(e.target.value)}
              placeholder="e.g. S10421 or Alessia Rossi"
              className={`${inputClass} mt-2`}
            />
          </ScrollReveal>

          <ScrollReveal delay={220}>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Restaurant</label>
            <p className="text-xs text-muted-foreground mt-0.5 mb-2">Choose which restaurant the credits should be for</p>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {allRestaurants.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRequestRestaurant(r.id)}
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
                placeholder="0.00"
                className="w-full rounded-xl border border-border bg-card py-2.5 pl-8 pr-4 text-sm tabular-nums placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal delay={300}>
            <button
              onClick={handleGenerateQR}
              disabled={!requestId || !requestRestaurant || !requestAmount}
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
