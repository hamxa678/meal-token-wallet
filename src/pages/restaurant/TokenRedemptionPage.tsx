import { useState, useMemo, useRef, useCallback } from "react";
import { ScrollReveal } from "@/components/ScrollReveal";
import { CheckCircle2, XCircle, Zap, Plus, X, Pencil, Search, Camera, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { mockTokenRedemptions, mockStudentCards } from "@/data/restaurantMock";
import type { TokenRedemption } from "@/data/restaurantMock";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const TOKEN_DEFAULTS: Record<"lunch" | "dinner", number> = {
  lunch: 4.3,
  dinner: 11.8,
};

export default function TokenRedemptionPage() {
  const [redemptions, setRedemptions] = useState<TokenRedemption[]>(mockTokenRedemptions);
  const [filter, setFilter] = useState<"all" | "success" | "failed">("all");
  const [showRedeemForm, setShowRedeemForm] = useState(false);

  // Redeem form state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [redeemTokenType, setRedeemTokenType] = useState<"lunch" | "dinner">("lunch");
  const [redeemAmount, setRedeemAmount] = useState(String(TOKEN_DEFAULTS.lunch));
  const [redeemStatus, setRedeemStatus] = useState<"success" | "failed">("success");
  const [redeemMessage, setRedeemMessage] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);

  // Camera scan state
  const [showCamera, setShowCamera] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    setShowCamera(true);
    setCameraReady(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => setCameraReady(true);
      }
    } catch {
      toast.error("Camera access denied or unavailable");
      setShowCamera(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setShowCamera(false);
    setCameraReady(false);
    setScanning(false);
  }, []);

  const captureAndScan = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    setScanning(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);

    // Simulate AI OCR processing with a brief delay
    setTimeout(() => {
      // Pick a random mock student to simulate a successful scan
      const randomStudent = mockStudentCards[Math.floor(Math.random() * mockStudentCards.length)];
      setSelectedStudentId(randomStudent.studentId);
      setSearchQuery(randomStudent.studentName);
      setShowSearchResults(false);
      toast.success(`Card scanned: ${randomStudent.studentName} (${randomStudent.studentId})`);
      stopCamera();
    }, 1500);
  }, [stopCamera]);

  const filtered = filter === "all" ? redemptions : redemptions.filter((r) => r.status === filter);
  const successCount = redemptions.filter((r) => r.status === "success").length;
  const failedCount = redemptions.filter((r) => r.status === "failed").length;
  const totalRedeemed = redemptions.filter((r) => r.status === "success").reduce((s, r) => s + r.amount, 0);

  const matchedStudents = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return mockStudentCards.filter(
      (c) =>
        c.studentName.toLowerCase().includes(q) ||
        c.studentId.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const selectedStudent = selectedStudentId
    ? mockStudentCards.find((c) => c.studentId === selectedStudentId)
    : null;

  const retryRedemption = (id: string) => {
    setRedemptions(redemptions.map((r) => r.id === id ? { ...r, status: "success" as const, failureReason: undefined } : r));
    toast.success("Token redeemed successfully on retry");
  };

  const handleTokenTypeChange = (type: "lunch" | "dinner") => {
    setRedeemTokenType(type);
    setRedeemAmount(String(TOKEN_DEFAULTS[type]));
  };

  const resetForm = () => {
    setSearchQuery("");
    setSelectedStudentId(null);
    setRedeemTokenType("lunch");
    setRedeemAmount(String(TOKEN_DEFAULTS.lunch));
    setRedeemStatus("success");
    setRedeemMessage("");
    setShowSearchResults(false);
    setEditingId(null);
  };

  const handleRedeem = () => {
    if (!selectedStudent) {
      toast.error("Please select a student first.");
      return;
    }
    const amt = parseFloat(redeemAmount);
    if (isNaN(amt) || amt <= 0) {
      toast.error("Enter a valid token amount.");
      return;
    }

    if (editingId) {
      // Update existing
      setRedemptions(redemptions.map((r) =>
        r.id === editingId
          ? {
              ...r,
              studentName: selectedStudent.studentName,
              tokenType: redeemTokenType,
              amount: amt,
              status: redeemStatus,
              failureReason: redeemStatus === "failed" && redeemMessage.trim() ? redeemMessage.trim() : undefined,
            }
          : r
      ));
      toast.success("Redemption updated successfully");
    } else {
      const newRedemption: TokenRedemption = {
        id: `tr-${Date.now()}`,
        studentName: selectedStudent.studentName,
        tokenType: redeemTokenType,
        amount: amt,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        status: redeemStatus,
        failureReason: redeemStatus === "failed" && redeemMessage.trim() ? redeemMessage.trim() : undefined,
      };
      setRedemptions([newRedemption, ...redemptions]);
      toast.success(redeemStatus === "success" ? "Token redeemed successfully" : "Redemption logged as failed");
    }

    resetForm();
    setShowRedeemForm(false);
  };

  const startEdit = (r: TokenRedemption) => {
    const student = mockStudentCards.find((c) => c.studentName === r.studentName);
    setEditingId(r.id);
    setSearchQuery(r.studentName);
    setSelectedStudentId(student?.studentId ?? null);
    setRedeemTokenType(r.tokenType);
    setRedeemAmount(String(r.amount));
    setRedeemStatus(r.status);
    setRedeemMessage(r.failureReason ?? "");
    setShowSearchResults(false);
    setShowRedeemForm(true);
  };

  return (
    <div className="min-h-screen pb-24">
      <ScrollReveal>
        <div className="px-5 pt-14 pb-2 flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">Token Redemptions</h1>
            <p className="text-sm text-muted-foreground mt-1">Redeem student meal tokens</p>
          </div>
          <button
            onClick={() => {
              if (showRedeemForm) resetForm();
              setShowRedeemForm(!showRedeemForm);
            }}
            className="flex items-center gap-1.5 rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground active:scale-95 transition-transform"
          >
            {showRedeemForm ? <X size={14} /> : <Plus size={14} />}
            {showRedeemForm ? "Cancel" : "Redeem"}
          </button>
        </div>
      </ScrollReveal>

      {/* Redeem / Edit Form */}
      {showRedeemForm && (
        <ScrollReveal delay={30}>
          <div className="mx-5 mt-3 rounded-2xl bg-card border-2 border-accent/30 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {editingId ? "Edit Redemption" : "New Redemption (after POS swipe)"}
            </p>

            {/* Student search */}
            <div className="relative">
              <label className="text-xs text-muted-foreground mb-1 block">Search Student</label>
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Type student name or ID…"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSearchResults(true);
                      if (!e.target.value.trim()) setSelectedStudentId(null);
                    }}
                    onFocus={() => searchQuery.trim() && setShowSearchResults(true)}
                    className="rounded-xl pl-9"
                  />
                </div>
                <button
                  type="button"
                  onClick={startCamera}
                  className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 active:scale-95 transition-all"
                  title="Scan student card with camera"
                >
                  <Camera size={18} />
                </button>
              </div>
              {selectedStudent && !showSearchResults && (
                <p className="text-xs text-accent mt-1">
                  ✓ {selectedStudent.studentName} <span className="text-muted-foreground">({selectedStudent.studentId})</span>
                </p>
              )}
              {showSearchResults && searchQuery.trim() && (
                <div className="absolute z-20 left-0 right-0 mt-1 rounded-xl bg-card border border-border shadow-lg max-h-48 overflow-y-auto">
                  {matchedStudents.length === 0 ? (
                    <p className="text-xs text-muted-foreground p-3 text-center">No students found</p>
                  ) : (
                    matchedStudents.map((s) => (
                      <button
                        key={s.studentId}
                        onClick={() => {
                          setSelectedStudentId(s.studentId);
                          setSearchQuery(s.studentName);
                          setShowSearchResults(false);
                        }}
                        className="w-full text-left px-3 py-2.5 hover:bg-secondary/60 transition-colors flex items-center justify-between"
                      >
                        <span className="text-sm font-medium">{s.studentName}</span>
                        <span className="text-xs text-muted-foreground">{s.studentId}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Token Type</label>
                <div className="flex rounded-xl bg-secondary p-1 gap-1">
                  {(["lunch", "dinner"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => handleTokenTypeChange(t)}
                      className={`flex-1 rounded-lg py-2 text-xs font-medium capitalize transition-all ${redeemTokenType === t ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Amount (€)</label>
                <Input
                  type="number"
                  value={redeemAmount}
                  onChange={(e) => setRedeemAmount(e.target.value)}
                  className="rounded-xl"
                  min="0"
                  step="0.1"
                />
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Default: €{TOKEN_DEFAULTS[redeemTokenType].toFixed(1)}
                </p>
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">POS Result</label>
              <div className="flex rounded-xl bg-secondary p-1 gap-1">
                <button
                  onClick={() => setRedeemStatus("success")}
                  className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all ${redeemStatus === "success" ? "bg-accent/10 text-accent shadow-sm" : "text-muted-foreground"}`}
                >
                  ✓ Success
                </button>
                <button
                  onClick={() => setRedeemStatus("failed")}
                  className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all ${redeemStatus === "failed" ? "bg-destructive/10 text-destructive shadow-sm" : "text-muted-foreground"}`}
                >
                  ✗ Failed
                </button>
              </div>
            </div>

            {redeemStatus === "failed" && (
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Failure Reason</label>
                <Input
                  placeholder="e.g. POS terminal offline"
                  value={redeemMessage}
                  onChange={(e) => setRedeemMessage(e.target.value)}
                  className="rounded-xl"
                />
              </div>
            )}

            <button
              onClick={handleRedeem}
              disabled={!selectedStudent}
              className="w-full rounded-xl bg-accent py-3 text-sm font-bold text-accent-foreground active:scale-[0.97] transition-transform disabled:opacity-50"
            >
              {editingId ? "Update Redemption" : "Log Redemption"}
            </button>
          </div>
        </ScrollReveal>
      )}

      {/* Stats */}
      <div className="px-5 grid grid-cols-3 gap-2 mt-3">
        <ScrollReveal delay={60}>
          <div className="rounded-xl bg-card border border-border p-3 text-center">
            <p className="text-lg font-bold">€{totalRedeemed.toFixed(1)}</p>
            <p className="text-[10px] text-muted-foreground">Redeemed</p>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={80}>
          <div className="rounded-xl bg-card border border-border p-3 text-center">
            <p className="text-lg font-bold text-accent">{successCount}</p>
            <p className="text-[10px] text-muted-foreground">Success</p>
          </div>
        </ScrollReveal>
        <ScrollReveal delay={100}>
          <div className="rounded-xl bg-card border border-border p-3 text-center">
            <p className="text-lg font-bold text-destructive">{failedCount}</p>
            <p className="text-[10px] text-muted-foreground">Failed</p>
          </div>
        </ScrollReveal>
      </div>

      {/* Filter */}
      <ScrollReveal delay={120}>
        <div className="px-5 mt-4 flex rounded-xl bg-secondary p-1 gap-1">
          {(["all", "success", "failed"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all active:scale-[0.97] capitalize ${filter === f ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
      </ScrollReveal>

      {/* List */}
      <div className="px-5 mt-4 space-y-2">
        {filtered.map((r, i) => (
          <ScrollReveal key={r.id} delay={140 + i * 30}>
            <div className="rounded-xl bg-card border border-border p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {r.status === "success" ? (
                    <CheckCircle2 size={16} className="text-accent" />
                  ) : (
                    <XCircle size={16} className="text-destructive" />
                  )}
                  <div>
                    <p className="text-sm font-medium">{r.studentName}</p>
                    <p className="text-xs text-muted-foreground">{r.tokenType} token · {r.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold">€{r.amount.toFixed(2)}</p>
                  <button
                    onClick={() => startEdit(r)}
                    className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
                    title="Edit redemption"
                  >
                    <Pencil size={13} />
                  </button>
                </div>
              </div>
              {r.failureReason && (
                <div className="mt-2 rounded-lg bg-destructive/5 p-2">
                  <p className="text-xs text-destructive">{r.failureReason}</p>
                  <button onClick={() => retryRedemption(r.id)} className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-primary active:scale-95 transition-transform">
                    <Zap size={12} /> Retry Redemption
                  </button>
                </div>
              )}
            </div>
          </ScrollReveal>
        ))}
      </div>

      {/* Camera Scanner Dialog */}
      <Dialog open={showCamera} onOpenChange={(open) => { if (!open) stopCamera(); }}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden">
          <DialogHeader className="p-4 pb-2">
            <DialogTitle className="flex items-center gap-2 text-base">
              <ScanLine size={18} className="text-accent" />
              Scan Student Card
            </DialogTitle>
          </DialogHeader>
          <div className="relative bg-black aspect-video">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <canvas ref={canvasRef} className="hidden" />
            {/* Scan overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[70%] h-[55%] border-2 border-accent/60 rounded-xl relative">
                <div className="absolute -top-0.5 -left-0.5 w-5 h-5 border-t-[3px] border-l-[3px] border-accent rounded-tl-lg" />
                <div className="absolute -top-0.5 -right-0.5 w-5 h-5 border-t-[3px] border-r-[3px] border-accent rounded-tr-lg" />
                <div className="absolute -bottom-0.5 -left-0.5 w-5 h-5 border-b-[3px] border-l-[3px] border-accent rounded-bl-lg" />
                <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 border-b-[3px] border-r-[3px] border-accent rounded-br-lg" />
              </div>
            </div>
            {scanning && (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                <p className="text-white text-sm font-medium">Scanning card…</p>
              </div>
            )}
          </div>
          <div className="p-4 pt-2 space-y-2">
            <p className="text-xs text-muted-foreground text-center">
              Position the student debit card within the frame
            </p>
            <button
              onClick={captureAndScan}
              disabled={!cameraReady || scanning}
              className="w-full rounded-xl bg-accent py-3 text-sm font-bold text-accent-foreground active:scale-[0.97] transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Camera size={16} />
              {scanning ? "Scanning…" : "Capture & Scan"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
