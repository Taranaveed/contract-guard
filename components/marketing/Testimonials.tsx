const testimonials = [
  {
    quote:
      'ContractGuard caught an auto-renewal clause buried on page 12 that would have locked me into a $3,000/month SaaS contract. Saved me thousands.',
    name: 'Sarah K.',
    role: 'Freelance Designer',
    avatar: 'SK',
  },
  {
    quote:
      'As a startup founder, I sign vendor contracts weekly. This tool gives me lawyer-level insights in 30 seconds. Absolute game changer.',
    name: 'James M.',
    role: 'Startup Founder',
    avatar: 'JM',
  },
  {
    quote:
      'I used to pay $500 per contract review. ContractGuard flagged the same issues for $29/month. The suggested rewrites are incredibly helpful.',
    name: 'Alex R.',
    role: 'Small Business Owner',
    avatar: 'AR',
  },
];

export function Testimonials() {
  return (
    <section className="px-4 py-20 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-12 text-center text-3xl font-extrabold tracking-tight">
          Loved by freelancers and founders
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-lg border border-border bg-card p-6 shadow-card">
              <p className="mb-6 text-text-secondary">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                  {t.avatar}
                </div>
                <div>
                  <p className="font-semibold">{t.name}</p>
                  <p className="text-sm text-text-secondary">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
