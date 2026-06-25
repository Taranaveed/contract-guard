import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { DISCLAIMER } from '@/lib/utils';

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <h1 className="mb-8 text-3xl font-extrabold">Terms of Service</h1>
        <div className="prose prose-sm max-w-none space-y-6 text-text-secondary">
          <p>Last updated: {new Date().toLocaleDateString()}</p>

          <section>
            <h2 className="text-xl font-bold text-text-primary">1. Acceptance of Terms</h2>
            <p>
              By accessing or using ContractGuard, you agree to be bound by these Terms of Service.
              If you do not agree, do not use the service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">2. Not Legal Advice</h2>
            <p>{DISCLAIMER}</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">3. Service Description</h2>
            <p>
              ContractGuard provides AI-powered contract analysis for informational purposes. We do
              not guarantee accuracy, completeness, or suitability for any particular purpose.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">4. Subscriptions & Billing</h2>
            <p>
              Paid plans are billed monthly through Stripe. You may cancel at any time through
              your account settings. Refunds are handled on a case-by-case basis within 14 days
              of purchase.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">5. Acceptable Use</h2>
            <p>
              You may not use ContractGuard to analyze documents you do not have the right to
              access, attempt to reverse-engineer our AI systems, or use the service for any
              unlawful purpose.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">6. Limitation of Liability</h2>
            <p>
              ContractGuard shall not be liable for any damages arising from your use of the
              service or reliance on analysis results. Our total liability is limited to the
              amount you paid us in the 12 months preceding the claim.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">7. Contact</h2>
            <p>Questions? Email legal@contractguard.com</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
