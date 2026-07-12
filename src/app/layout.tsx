import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import Providers from '@/components/providers';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'FitPulse — Premium Fitness & Nutrition Tracker',
  description: 'Track workouts, meals, body metrics, and reach your goals with interactive dashboards, analytics, and admin audit tools.',
  keywords: ['fitness tracker', 'nutrition logger', 'workout analytics', 'SaaS', 'health app'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" style={{ colorScheme: 'dark' }}>
      <body className={outfit.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
