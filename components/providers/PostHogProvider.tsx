'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { initPostHog, analytics } from '@/lib/analytics';

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    initPostHog();
  }, []);

  useEffect(() => {
    if (pathname) {
      analytics.pageView(pathname);
    }
  }, [pathname]);

  return <>{children}</>;
}
