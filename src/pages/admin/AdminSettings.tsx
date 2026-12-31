import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSettings } from "@/hooks/useData";
import { errorMessage, must } from "@/lib/platform";

interface PlatformSettings {
  lunchTokenPrice: number;
  dinnerTokenPrice: number;
  lunchStartsAt: string;
  lunchEndsAt: string;
  dinnerStartsAt: string;
  dinnerEndsAt: string;
  platformFeePercent: number;
  announcement: string;
}

export default function AdminSettings() {
  const { data } = useSettings();
  if (!data) return <p className="p-6 text-sm text-muted-foreground">Loading…</p>;
  return (
    <SettingsForm
      initial={{
        lunchTokenPrice: Number(data.lunch_token_price),
        dinnerTokenPrice: Number(data.dinner_token_price),
        lunchStartsAt: data.lunch_starts_at.slice(0, 5),
        lunchEndsAt: data.lunch_ends_at.slice(0, 5),
        dinnerStartsAt: data.dinner_starts_at.slice(0, 5),
        dinnerEndsAt: data.dinner_ends_at.slice(0, 5),
        platformFeePercent: Number(data.platform_fee_percent),
        announcement: data.announcement,
      }}
    />
  );
}

function SettingsForm({ initial }: { initial: PlatformSettings }) {
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<PlatformSettings>(initial);

  const save = useMutation({
    mutationFn: () =>
      must(supabase.from("platform_settings").update({
        lunch_token_price: settings.lunchTokenPrice,
        dinner_token_price: settings.dinnerTokenPrice,
        lunch_starts_at: settings.lunchStartsAt,
        lunch_ends_at: settings.lunchEndsAt,
        dinner_starts_at: settings.dinnerStartsAt,
        dinner_ends_at: settings.dinnerEndsAt,
        platform_fee_percent: settings.platformFeePercent,
        announcement: settings.announcement.trim(),
      }).eq("id", true)),
    onSuccess: () => toast.success("Platform settings updated"),
    onError: (e) => toast.error(errorMessage(e)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["settings"] }),
  });
  const handleSave = () => {
    const toMinutes = (time: string) => {
      const [hour, minute] = time.split(":").map(Number);
      return hour * 60 + minute;
    };
    if (!settings.lunchStartsAt || !settings.lunchEndsAt || !settings.dinnerStartsAt || !settings.dinnerEndsAt) {
      toast.error("Set a start and end time for both tokens.");
      return;
    }
    if (toMinutes(settings.lunchStartsAt) >= toMinutes(settings.lunchEndsAt) || toMinutes(settings.dinnerStartsAt) >= toMinutes(settings.dinnerEndsAt)) {
      toast.error("Each token's start time must be before its end time.");
      return;
    }
    if (toMinutes(settings.lunchEndsAt) > toMinutes(settings.dinnerStartsAt)) {
      toast.error("Lunch must finish before dinner starts so the windows do not overlap.");
      return;
    }
    save.mutate();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">System Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Global platform configuration</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Token Pricing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Lunch Token Price (€)</label>
              <Input
                type="number"
                step="0.1"
                value={settings.lunchTokenPrice}
                onChange={(e) => setSettings({ ...settings, lunchTokenPrice: Number(e.target.value) })}
                className="rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Dinner Token Price (€)</label>
              <Input
                type="number"
                step="0.1"
                value={settings.dinnerTokenPrice}
                onChange={(e) => setSettings({ ...settings, dinnerTokenPrice: Number(e.target.value) })}
                className="rounded-xl"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Token Time Windows</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-xs text-muted-foreground">Use 24-hour times in Italy. Students can use 360 Welfare only during these windows.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-3">
              <p className="text-sm font-medium">Lunch token</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="lunch-starts-at" className="text-xs text-muted-foreground mb-1 block">Lunch start time</label>
                  <Input id="lunch-starts-at" type="time" step={60} value={settings.lunchStartsAt} onChange={(e) => setSettings({ ...settings, lunchStartsAt: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label htmlFor="lunch-ends-at" className="text-xs text-muted-foreground mb-1 block">Lunch end time</label>
                  <Input id="lunch-ends-at" type="time" step={60} value={settings.lunchEndsAt} onChange={(e) => setSettings({ ...settings, lunchEndsAt: e.target.value })} className="rounded-xl" />
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-sm font-medium">Dinner token</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dinner-starts-at" className="text-xs text-muted-foreground mb-1 block">Dinner start time</label>
                  <Input id="dinner-starts-at" type="time" step={60} value={settings.dinnerStartsAt} onChange={(e) => setSettings({ ...settings, dinnerStartsAt: e.target.value })} className="rounded-xl" />
                </div>
                <div>
                  <label htmlFor="dinner-ends-at" className="text-xs text-muted-foreground mb-1 block">Dinner end time</label>
                  <Input id="dinner-ends-at" type="time" step={60} value={settings.dinnerEndsAt} onChange={(e) => setSettings({ ...settings, dinnerEndsAt: e.target.value })} className="rounded-xl" />
                </div>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground">Lunch must finish before dinner starts; overnight windows are not supported.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Platform Fees</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Platform Fee (%)</label>
            <Input
              type="number"
              min={0}
              max={100}
              step={0.5}
              value={settings.platformFeePercent}
              onChange={(e) => setSettings({ ...settings, platformFeePercent: Number(e.target.value) })}
              className="rounded-xl max-w-xs"
            />
            <p className="text-[10px] text-muted-foreground mt-1">Platform fee setting (automatic settlement is not connected yet)</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Platform Announcement</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Announcement Message</label>
            <textarea
              value={settings.announcement}
              onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
              rows={3}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Write a platform-wide announcement..."
            />
            <p className="text-[10px] text-muted-foreground mt-1">Visible to all users on login</p>
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} disabled={save.isPending} className="rounded-xl px-8">
        Save All Settings
      </Button>
    </div>
  );
}
