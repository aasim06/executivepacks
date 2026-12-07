import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Free Live CAD DieLine Studio (MM) | Executive Packs',
  description:
    'Generate precision millimeter-accurate structural CAD box dielines for bakery, mailer, hanger, medicine, and rigid boxes online for free.',
  path: '/dieline-studio',
  keywords: [
    'free CAD dieline generator',
    'packaging box dieline template',
    'custom box structural dieline mm',
  ],
});

export default function DielineStudioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
