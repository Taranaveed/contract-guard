import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Hero } from '@/components/marketing/Hero';
import { Pricing } from '@/components/marketing/Pricing';
import { FAQ } from '@/components/marketing/FAQ';
import { Testimonials } from '@/components/marketing/Testimonials';
import { Upload, Brain, FileCheck, RefreshCw, Copyright, Scale, CreditCard, Ban, FileX } from 'lucide-react';

const riskCategories = [
  { icon: RefreshCw, title: 'Auto-Renewal Traps', desc: 'Silent renewals that lock you in without notice' },
  { icon: Copyright, title: 'IP Ownership Grabs', desc: 'Clauses that transfer your work before you get paid' },
  { icon: Scale, title: 'Unlimited Liability', desc: 'Exposure to damages far beyond the contract value' },
  { icon: Ban, title: 'Non-Compete Overreach', desc: 'Restrictions that kill your future earning potential' },
  { icon: CreditCard, title: 'Payment Term Abuse', desc: 'Net-90 terms and subjective approval requirements' },
  { icon: FileX, title: 'Termination Landmines', desc: 'One-sided termination with no exit strategy' },
];

const steps = [
  { icon: Upload, title: 'Upload your contract', desc: 'PDF, DOCX, TXT, or paste text directly' },
  { icon: Brain, title: 'AI analyzes every clause', desc: 'Scored against 20+ years of contract law patterns' },
  { icon: FileCheck, title: 'Get your risk report', desc: 'Plain English explanations with exact fixes' },
];

export default function LandingPage() {
  return (
    <>
      <Header />
      <main>
        <Hero />

        <section className="px-4 py-20 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-12 text-center text-3xl font-extrabold tracking-tight">How It Works</h2>
            <div className="grid gap-8 md:grid-cols-3">
              {steps.map((step, i) => (
                <div key={i} className="text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-primary/5">
                    <step.icon className="h-8 w-8 text-primary" />
                  </div>
                  <div className="mb-2 text-sm font-bold text-accent">Step {i + 1}</div>
                  <h3 className="mb-2 text-xl font-bold">{step.title}</h3>
                  <p className="text-text-secondary">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-background px-4 py-20 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-4 text-center text-3xl font-extrabold tracking-tight">
              Risk Categories We Catch
            </h2>
            <p className="mb-12 text-center text-text-secondary">
              Our AI is trained to spot the clauses lawyers charge hundreds to find
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {riskCategories.map((cat) => (
                <div key={cat.title} className="rounded-lg border border-border bg-card p-6 shadow-card">
                  <cat.icon className="mb-3 h-8 w-8 text-accent" />
                  <h3 className="mb-2 font-bold">{cat.title}</h3>
                  <p className="text-sm text-text-secondary">{cat.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Pricing />
        <Testimonials />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
