import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Order Custom Printed Boxes Online | Executive Packs',
  description:
    'Select your box style, specify dimensions, upload print artwork, and confirm your wholesale custom packaging order directly on WhatsApp with factory-direct rates.',
  path: '/order',
  keywords: [
    'order custom boxes online Pakistan',
    'custom printed box order',
    'WhatsApp packaging order',
    'wholesale rigid boxes Lahore',
  ],
});

export default function OrderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
