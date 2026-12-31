import { useState, useRef, useCallback } from "react";
import { Camera, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useRestaurantStudents } from "@/hooks/useData";
import { errorMessage, scanCard } from "@/lib/platform";

interface CameraScannerProps {
  onScan: (studentId: string, studentName: string) => void;
}

const clean = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

/** `onScan` receives the matched student's account id and name. */
export function useCameraScanner({ onScan }: CameraScannerProps) {
  const { data: students = [] } = useRestaurantStudents();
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

  const captureAndScan = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setScanning(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const scale = Math.min(1, 1280 / video.videoWidth);
    canvas.width = video.videoWidth * scale;
    canvas.height = video.videoHeight * scale;
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      const card = await scanCard(canvas.toDataURL("image/jpeg", 0.85));
      const byId = students.find((s) => card.student_id && clean(s.studentId) === clean(card.student_id));
      const byName = students.filter((s) => card.name && clean(s.studentName) === clean(card.name));
      const match = byId ?? (byName.length === 1 ? byName[0] : undefined);
      if (match) {
        onScan(match.id, match.studentName);
        toast.success(`Card scanned: ${match.studentName} (${match.studentId})`);
      } else if (card.name || card.student_id) {
        toast.error(`No student of yours matches ${[card.name, card.student_id].filter(Boolean).join(" · ")}`);
      } else {
        toast.error("Couldn't read the card. Try again with better light.");
      }
    } catch (e) {
      toast.error(errorMessage(e));
    }
    stopCamera();
  }, [stopCamera, onScan, students]);

  return { showCamera, scanning, cameraReady, videoRef, canvasRef, startCamera, stopCamera, captureAndScan };
}

export function CameraScannerDialog({
  showCamera,
  scanning,
  cameraReady,
  videoRef,
  canvasRef,
  stopCamera,
  captureAndScan,
}: ReturnType<typeof useCameraScanner>) {
  return (
    <Dialog open={showCamera} onOpenChange={(open) => { if (!open) stopCamera(); }}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <ScanLine size={18} className="text-accent" />
            Scan Student Card
          </DialogTitle>
        </DialogHeader>
        <div className="relative bg-black aspect-[4/3] overflow-hidden">
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          <canvas ref={canvasRef} className="hidden" />
          {/* Scan overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-64 h-40 relative">
              <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-accent rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-accent rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-accent rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-accent rounded-br-lg" />
              {scanning && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-0.5 bg-accent/60 animate-pulse" />
                </div>
              )}
            </div>
          </div>
          {scanning && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <div className="h-8 w-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-white font-medium">Processing card…</p>
              </div>
            </div>
          )}
        </div>
        <p className="px-4 pt-3 text-xs text-muted-foreground">Capture &amp; Scan sends this photo to Lovable AI to read the student name and ID. Cover account numbers and other banking details first. The app does not save the photo.</p>
        <div className="p-4 flex gap-2">
          <button
            onClick={stopCamera}
            className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-secondary transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={captureAndScan}
            disabled={!cameraReady || scanning}
            className="flex-1 rounded-xl bg-accent py-2.5 text-sm font-bold text-accent-foreground active:scale-[0.97] transition-transform disabled:opacity-50"
          >
            {scanning ? "Scanning…" : "Capture & Scan"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function CameraButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 active:scale-95 transition-all"
      title="Scan student card with camera"
    >
      <Camera size={18} />
    </button>
  );
}
