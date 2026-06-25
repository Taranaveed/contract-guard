import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
        <h1 className="mb-8 text-3xl font-extrabold">Privacy Policy</h1>
        <div className="prose prose-sm max-w-none space-y-6 text-text-secondary">
          <p>Last updated: {new Date().toLocaleDateString()}</p>

          <section>
            <h2 className="text-xl font-bold text-text-primary">1. Information We Collect</h2>
            <p>
              We collect information you provide directly: email address, name, and contract
              documents you upload for analysis. We also collect usage data through analytics
              tools to improve our service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">2. How We Use Your Data</h2>
            <p>
              Contract text is analyzed in memory by default and is not stored unless you explicitly
              opt in to save your analysis history. We use your email to send account-related
              communications and analysis notifications.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">3. Data Storage & Security</h2>
            <p>
              Data is encrypted in transit (TLS) and at rest. Saved analyses are stored in
              Supabase with row-level security. Raw contract files, if uploaded, are automatically
              deleted after 24 hours unless you opt in to storage.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">4. Third-Party Services</h2>
            <p>
              We use Groq (AI analysis), Supabase (database & auth), Stripe (payments),
              Resend (email), PostHog (analytics), and Sentry (error tracking). Each provider
              has their own privacy policy governing their handling of data.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">5. Your Rights (GDPR)</h2>
            <p>
              You have the right to access, export, and delete your personal data. Use the
              &quot;Delete All My Contracts&quot; button in Settings, or contact us at
              privacy@contractguard.com for full account deletion.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-text-primary">6. Contact</h2>
            <p>Questions about this policy? Email privacy@contractguard.com</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
