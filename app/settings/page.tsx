'use client';

import { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { analytics } from '@/lib/analytics';
import { Loader2 } from 'lucide-react';

export default function SettingsPage() {
  const [profile, setProfile] = useState<{
    full_name: string;
    email: string;
    plan: string;
    notification_analysis: boolean;
    notification_weekly: boolean;
    notification_usage: boolean;
    api_key: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        if (data) setProfile(data);
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from('profiles')
        .update({
          full_name: profile.full_name,
          notification_analysis: profile.notification_analysis,
          notification_weekly: profile.notification_weekly,
          notification_usage: profile.notification_usage,
        })
        .eq('id', user.id);
    }
    setSaving(false);
  };

  const handlePortal = async () => {
    const response = await fetch('/api/stripe/portal', { method: 'POST' });
    const data = await response.json();
    if (data.url) window.location.href = data.url;
  };

  const handleDeleteAll = async () => {
    if (!confirm('Delete all your contracts? This cannot be undone.')) return;
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('contracts').delete().eq('user_id', user.id);
    }
  };

  const generateApiKey = async () => {
    const key = crypto.randomUUID();
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from('profiles').update({ api_key: key }).eq('id', user.id);
      setProfile((p) => p ? { ...p, api_key: key } : p);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-8">
        <h1 className="mb-8 text-3xl font-extrabold">Settings</h1>

        <section className="mb-8 rounded-lg border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4 text-lg font-bold">Profile</h2>
          <div className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input
                value={profile?.full_name || ''}
                onChange={(e) =>
                  setProfile((p) => p ? { ...p, full_name: e.target.value } : p)
                }
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={profile?.email || ''} disabled />
            </div>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </section>

        <section className="mb-8 rounded-lg border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4 text-lg font-bold">Subscription</h2>
          <p className="mb-4 text-text-secondary">
            Current plan: <strong className="capitalize">{profile?.plan || 'free'}</strong>
          </p>
          {profile?.plan !== 'free' ? (
            <Button variant="outline" onClick={handlePortal}>
              Manage Subscription
            </Button>
          ) : (
            <Button
              onClick={() => {
                analytics.track('upgrade_clicked', { fromPlan: 'free', location: 'settings' });
                window.location.href = '/pricing';
              }}
            >
              Upgrade to Pro
            </Button>
          )}
        </section>

        <section className="mb-8 rounded-lg border border-border bg-card p-6 shadow-card">
          <h2 className="mb-4 text-lg font-bold">Notifications</h2>
          <div className="space-y-4">
            {[
              { key: 'notification_analysis', label: 'Analysis complete emails' },
              { key: 'notification_weekly', label: 'Weekly summary emails' },
              { key: 'notification_usage', label: 'Usage warning emails' },
            ].map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between">
                <Label>{label}</Label>
                <Switch
                  checked={profile?.[key as keyof typeof profile] as boolean ?? true}
                  onCheckedChange={(v) =>
                    setProfile((p) => p ? { ...p, [key]: v } : p)
                  }
                />
              </div>
            ))}
          </div>
        </section>

        {profile?.plan === 'team' && (
          <section className="mb-8 rounded-lg border border-border bg-card p-6 shadow-card">
            <h2 className="mb-4 text-lg font-bold">API Key</h2>
            {profile.api_key ? (
              <code className="block rounded bg-background p-3 font-mono text-sm">
                {profile.api_key}
              </code>
            ) : (
              <Button variant="outline" onClick={generateApiKey}>
                Generate API Key
              </Button>
            )}
          </section>
        )}

        <section className="rounded-lg border border-accent/30 bg-accent/5 p-6">
          <h2 className="mb-4 text-lg font-bold text-accent">Data & Privacy</h2>
          <p className="mb-4 text-sm text-text-secondary">
            Permanently delete all your stored contracts and analysis history.
          </p>
          <Button variant="destructive" onClick={handleDeleteAll}>
            Delete All My Contracts
          </Button>
        </section>
      </main>
      <Footer />
    </>
  );
}
