import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { PostHogProvider } from '@/components/providers/PostHogProvider';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600', '700', '800'],
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'ContractGuard — AI Contract Risk Analyzer',
  description:
    'AI reads your contracts in seconds, flags risky clauses in plain English, and tells you exactly what to negotiate.',
  keywords: ['contract analysis', 'legal AI', 'freelance contracts', 'risk assessment'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${jetbrains.variable} font-sans`}>
        <PostHogProvider>{children}</PostHogProvider>
      </body>
    </html>
  );
}
