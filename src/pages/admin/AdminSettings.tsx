import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { mockPlatformSettings } from "@/data/adminMock";
import type { PlatformSettings } from "@/data/adminMock";

export default function AdminSettings() {
  const [settings, setSettings] = useState<PlatformSettings>(mockPlatformSettings);

  const handleSave = () => {
    toast.success("Platform settings updated");
  };

  return (
    <div className="p-6 space-y-6">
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
            <p className="text-[10px] text-muted-foreground mt-1">Applied to all restaurant transactions</p>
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

      <Button onClick={handleSave} className="rounded-xl px-8">
        Save All Settings
      </Button>
    </div>
  );
}
