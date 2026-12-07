import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Offline | Executive Packs',
  description: 'You are currently offline. Reconnect to browse Executive Packs.',
  path: '/offline',
  noIndex: true,
});

export default function OfflineLayout({ children }: { children: React.ReactNode }) {
  return children;
}
