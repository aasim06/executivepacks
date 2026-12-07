import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact Us & Lahore Factory Map | Executive Packs',
  description:
    'Visit or contact Executive Packs factory on Kasur Road, Lahore (Est. 1984). Call +92 331 4444855 or message on WhatsApp +92 337 3714845 for custom packaging quotes.',
  path: '/contact',
  keywords: [
    'Executive Packs contact',
    'packaging manufacturer Lahore',
    'custom boxes factory Pakistan',
    'Kasur Road packaging factory',
  ],
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
