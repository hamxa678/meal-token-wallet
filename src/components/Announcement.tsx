import { Megaphone } from "lucide-react";
import { useSettings } from "@/hooks/useData";

export function Announcement() {
  const { data } = useSettings();
  if (!data?.announcement) return null;
  return (
    <div className="mx-5 mt-3 flex items-start gap-2 rounded-2xl border border-primary/20 bg-primary/5 p-3">
      <Megaphone size={16} className="mt-0.5 shrink-0 text-primary" />
      <p className="text-xs">{data.announcement}</p>
    </div>
  );
}
