import Link from 'next/link';
import { Shield } from 'lucide-react';
import { DISCLAIMER } from '@/lib/utils';

export function Footer() {
  return (
    <footer className="border-t border-border bg-primary text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <Shield className="h-6 w-6 text-accent" />
              <span className="text-lg font-extrabold">ContractGuard</span>
            </div>
            <p className="mb-4 max-w-md text-sm text-gray-400">
              AI-powered contract risk analysis for freelancers, founders, and small business owners.
            </p>
            <p className="text-xs text-gray-500">{DISCLAIMER}</p>
          </div>

          <div>
            <h4 className="mb-3 font-semibold">Product</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/analyze" className="hover:text-white">Analyze Contract</Link></li>
              <li><Link href="/compare" className="hover:text-white">Compare Versions</Link></li>
              <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
              <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-semibold">Legal</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-800 pt-8 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} ContractGuard. Not legal advice.
        </div>
      </div>
    </footer>
  );
}
