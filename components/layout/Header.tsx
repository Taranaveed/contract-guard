import Link from 'next/link';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  showNav?: boolean;
}

export function Header({ showNav = true }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Shield className="h-7 w-7 text-accent" />
          <span className="text-xl font-extrabold tracking-tight text-primary">ContractGuard</span>
        </Link>

        {showNav && (
          <nav className="hidden items-center gap-6 md:flex">
            <Link href="/pricing" className="text-sm text-text-secondary hover:text-primary">
              Pricing
            </Link>
            <Link href="/analyze" className="text-sm text-text-secondary hover:text-primary">
              Analyze
            </Link>
            <Link href="/dashboard" className="text-sm text-text-secondary hover:text-primary">
              Dashboard
            </Link>
          </nav>
        )}

        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm">Log in</Button>
          </Link>
          <Link href="/analyze">
            <Button size="sm">Analyze Free</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
