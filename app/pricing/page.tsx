'use client';

import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Pricing, plans } from '@/components/marketing/Pricing';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';
import { analytics } from '@/lib/analytics';

const features = [
  { name: 'Contracts per month', free: '3', pro: 'Unlimited', team: 'Unlimited' },
  { name: 'Risk score', free: true, pro: true, team: true },
  { name: 'Top flagged clauses', free: '3', pro: 'All', team: 'All' },
  { name: 'Suggested rewrites', free: false, pro: true, team: true },
  { name: 'Contract comparison', free: false, pro: true, team: true },
  { name: 'PDF export', free: false, pro: true, team: true },
  { name: 'Email support', free: false, pro: true, team: true },
  { name: 'Team seats', free: '1', pro: '1', team: '5' },
  { name: 'Shared history', free: false, pro: false, team: true },
  { name: 'API access', free: false, pro: false, team: true },
  { name: 'Custom branding', free: false, pro: false, team: true },
  { name: 'Priority support', free: false, pro: false, team: true },
];

export default function PricingPage() {
  const handleCheckout = async (plan: 'pro' | 'team') => {
    analytics.track('upgrade_clicked', { fromPlan: 'free', location: 'pricing' });
    const response = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan }),
    });
    const data = await response.json();
    if (data.url) window.location.href = data.url;
  };

  return (
    <>
      <Header />
      <main>
        <div className="px-4 py-16 text-center sm:px-8">
          <h1 className="mb-4 text-4xl font-extrabold tracking-tight">Pricing</h1>
          <p className="text-text-secondary">Start free. Upgrade when you need more power.</p>
        </div>

        <Pricing />

        <section className="px-4 py-16 sm:px-8">
          <div className="mx-auto max-w-5xl overflow-x-auto">
            <h2 className="mb-8 text-center text-2xl font-bold">Feature Comparison</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="py-3 text-left">Feature</th>
                  <th className="py-3 text-center">Free</th>
                  <th className="py-3 text-center">Pro</th>
                  <th className="py-3 text-center">Team</th>
                </tr>
              </thead>
              <tbody>
                {features.map((f) => (
                  <tr key={f.name} className="border-b border-border">
                    <td className="py-3">{f.name}</td>
                    {(['free', 'pro', 'team'] as const).map((plan) => (
                      <td key={plan} className="py-3 text-center">
                        {typeof f[plan] === 'boolean' ? (
                          f[plan] ? (
                            <Check className="mx-auto h-4 w-4 text-safe" />
                          ) : (
                            <X className="mx-auto h-4 w-4 text-text-secondary" />
                          )
                        ) : (
                          f[plan]
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-background px-4 py-16 text-center sm:px-8">
          <h2 className="mb-4 text-2xl font-bold">Ready to protect yourself?</h2>
          <p className="mb-6 text-text-secondary">No credit card required to start.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/analyze">
              <Button size="lg">Start Free</Button>
            </Link>
            <Button size="lg" variant="outline" onClick={() => handleCheckout('pro')}>
              Get Pro — $29/mo
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
