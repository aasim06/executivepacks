import type { Metadata } from 'next';
import type { PackagingProduct } from '@/data/categories';
import type { CategoryMeta } from '@/data/categoriesMeta';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://executivepacks.vercel.app');

export const SITE_NAME = 'Executive Packs';
export const DEFAULT_OG_IMAGE = '/og-preview.jpg';

export interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
  noIndex?: boolean;
}

/**
 * Builds consistent Next.js Metadata with canonical URL, Open Graph,
 * Twitter Card, and robots directives for any page route.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  image = DEFAULT_OG_IMAGE,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const isDefaultOg = image === DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: path,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: path,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: image,
          ...(isDefaultOg ? { width: 1200, height: 630, type: 'image/jpeg' } : {}),
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'LocalBusiness'],
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: 'R.A Publishers',
        slogan: 'From Impact to Intact',
        foundingDate: '1984',
        url: SITE_URL,
        logo: `${SITE_URL}/assets/executive-packs-logo.jpg`,
        image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
        description:
          'Factory-direct custom printed packaging manufacturer in Lahore, Pakistan since 1984. Specializing in rigid setup boxes, bakery & gable boxes, corrugated mailers, carry bags, and bespoke retail cartons.',
        email: 'executivepacks@gmail.com',
        telephone: '+92-331-4444855',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '21 km Plot No.54, Kasur Rd, Asif Town',
          addressLocality: 'Lahore',
          addressRegion: 'Punjab',
          postalCode: '54440',
          addressCountry: 'PK',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 31.4031178,
          longitude: 74.3581428,
        },
        areaServed: {
          '@type': 'Country',
          name: 'Pakistan',
        },
        sameAs: [
          'https://www.linkedin.com/in/executive-packs-abb04a27b/',
          'https://www.youtube.com/@executivepacks123',
        ],
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: '+92-331-4444855',
            contactType: 'sales',
            areaServed: 'PK',
            availableLanguage: ['English', 'Urdu'],
          },
          {
            '@type': 'ContactPoint',
            telephone: '+92-337-3714845',
            contactType: 'customer service',
            areaServed: 'PK',
            availableLanguage: ['English', 'Urdu'],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description:
          'Custom printed packaging boxes, rigid setup boxes, CAD dielines, and factory-direct WhatsApp ordering.',
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}

export function buildProductJsonLd(product: PackagingProduct, canonicalPath: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || product.tagline,
    image: [toAbsoluteUrl(product.image)],
    sku: product.id,
    category: product.categoryLabel,
    brand: {
      '@type': 'Brand',
      name: SITE_NAME,
    },
    manufacturer: {
      '@id': `${SITE_URL}/#organization`,
    },
    material: product.materials.join(', '),
    offers: {
      '@type': 'Offer',
      url: toAbsoluteUrl(canonicalPath),
      priceCurrency: 'PKR',
      availability: 'https://schema.org/InStock',
      eligibleQuantity: {
        '@type': 'QuantitativeValue',
        minValue: product.moq,
        unitCode: 'C62',
      },
      seller: {
        '@id': `${SITE_URL}/#organization`,
      },
    },
  };
}

export function buildCollectionJsonLd(
  meta: CategoryMeta,
  products: PackagingProduct[]
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: meta.h1,
    description: meta.metaDescription,
    url: toAbsoluteUrl(`/${meta.slug}`),
    image: toAbsoluteUrl(meta.heroImage || DEFAULT_OG_IMAGE),
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.slice(0, 12).map((p, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: p.name,
        url: toAbsoluteUrl(`/box/${p.id}`),
      })),
    },
  };
}

export function buildHomepageFaqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is the minimum order quantity (MOQ) for custom printed boxes?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Executive Packs supports low-volume startup test runs starting from 25 boxes for select styles and standard factory runs with no strict MOQ lock-in.',
        },
      },
      {
        '@type': 'Question',
        name: 'How fast does Executive Packs manufacture and deliver custom packaging?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Standard custom folding cartons and retail boxes are typically manufactured and dispatched within 5 to 7 business days across Pakistan from our Lahore facility.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do you provide a free CAD structural dieline before printing?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Every custom packaging inquiry includes a 1:1 millimeter-accurate CAD dieline template via our Free CAD DieLine Studio and direct engineering support.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can I confirm a custom packaging order?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'You can select any box style, customize dimensions and quantity in our Order or Quote configurator, and submit your order directly to our Lahore factory desk via WhatsApp.',
        },
      },
    ],
  };
}
