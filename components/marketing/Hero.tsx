'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, FileWarning, AlertTriangle, Flag } from 'lucide-react';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-[#1a2d3d] px-4 py-20 text-white sm:px-8 sm:py-32">
      <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="mb-4 text-sm font-medium text-accent">Trusted by 10,000+ freelancers</p>
          <h1 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Know exactly what you&apos;re signing before it&apos;s too late
          </h1>
          <p className="mb-8 text-lg text-gray-300">
            AI reads your contracts in seconds, flags risky clauses in plain English, and tells you
            exactly what to negotiate. No lawyer needed.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/analyze">
              <Button size="lg" className="bg-accent hover:bg-accent/90">
                Analyze a Contract Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/analyze?sample=true">
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                See a Sample Report
              </Button>
            </Link>
          </div>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex -space-x-2">
              {['SK', 'JM', 'AR', 'LP', 'TC'].map((initials, i) => (
                <div
                  key={i}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary bg-accent text-xs font-bold"
                >
                  {initials}
                </div>
              ))}
            </div>
            <span className="text-sm text-gray-400">Trusted by 10,000+ freelancers</span>
          </div>
        </div>

        <div className="relative hidden lg:block">
          <ContractVisual />
        </div>
      </div>
    </section>
  );
}

function ContractVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="rounded-lg bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
          <FileWarning className="h-5 w-5 text-primary" />
          <span className="font-semibold text-primary">Service Agreement.pdf</span>
        </div>
        <div className="space-y-3">
          {[85, 92, 78, 95, 88, 70].map((width, i) => (
            <div key={i} className="h-2 rounded bg-gray-100" style={{ width: `${width}%` }} />
          ))}
        </div>

        <div className="absolute -right-4 top-16 animate-bounce rounded-lg border border-accent/30 bg-accent/10 p-3 shadow-lg">
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <AlertTriangle className="h-4 w-4" />
            Auto-Renewal Trap
          </div>
        </div>

        <div className="absolute -left-4 top-36 animate-pulse rounded-lg border border-warning/30 bg-warning/10 p-3 shadow-lg">
          <div className="flex items-center gap-2 text-sm font-medium text-warning">
            <Flag className="h-4 w-4" />
            IP Ownership Grab
          </div>
        </div>

        <div className="absolute -right-2 bottom-20 rounded-lg border border-accent/30 bg-accent/10 p-3 shadow-lg">
          <div className="flex items-center gap-2 text-sm font-medium text-accent">
            <AlertTriangle className="h-4 w-4" />
            Unlimited Liability
          </div>
        </div>
      </div>
    </div>
  );
}
