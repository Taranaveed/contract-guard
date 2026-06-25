import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Try ContractGuard with no commitment',
    features: [
      '3 contracts/month',
      'Basic risk score',
      'Top 3 flagged clauses',
      'No account required',
    ],
    cta: 'Start Free',
    href: '/analyze',
    popular: false,
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/month',
    description: 'For freelancers and solo founders',
    features: [
      'Unlimited contracts',
      'Full clause analysis',
      'Suggested rewrites',
      'Contract comparison',
      'Export PDF report',
      'Email support',
    ],
    cta: 'Start Pro Trial',
    href: '/signup?plan=pro',
    popular: true,
  },
  {
    name: 'Team',
    price: '$99',
    period: '/month',
    description: 'For teams reviewing contracts together',
    features: [
      'Everything in Pro',
      '5 team seats',
      'Shared contract history',
      'Priority support',
      'API access',
      'Custom branding on reports',
    ],
    cta: 'Start Team Trial',
    href: '/signup?plan=team',
    popular: false,
  },
];

export function Pricing() {
  return (
    <section className="px-4 py-20 sm:px-8" id="pricing">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="text-text-secondary">Start free. Upgrade when you need more.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-lg border bg-card p-8 shadow-card ${
                plan.popular ? 'border-accent ring-2 ring-accent' : 'border-border'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-1 text-xs font-bold text-white">
                  Most Popular
                </span>
              )}
              <h3 className="mb-1 text-xl font-bold">{plan.name}</h3>
              <div className="mb-2">
                <span className="text-4xl font-extrabold">{plan.price}</span>
                <span className="text-text-secondary">{plan.period}</span>
              </div>
              <p className="mb-6 text-sm text-text-secondary">{plan.description}</p>
              <ul className="mb-8 space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-safe" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href={plan.href} className="block">
                <Button
                  className="w-full"
                  variant={plan.popular ? 'default' : 'outline'}
                >
                  {plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export { plans };
