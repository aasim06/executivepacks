import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Packaging Guides, Materials & Printing Blog | Executive Packs',
  description:
    'Expert guides on custom food packaging, kraft vs bleached SBS paperboard, offset vs digital printing, and CAD dieline design from Executive Packs.',
  path: '/blogs',
  keywords: [
    'custom packaging blog',
    'kraft vs SBS paperboard',
    'offset vs digital printing packaging',
    'food grade packaging Pakistan',
  ],
});

export default function BlogsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
