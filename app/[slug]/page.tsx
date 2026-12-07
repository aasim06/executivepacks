import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CategoryModal from '@/components/CategoryModal';
import { CATEGORIES_META } from '@/data/categoriesMeta';
import { PACKAGING_PRODUCTS, PackagingProduct } from '@/data/categories';
import { INDUSTRY_STYLE_ITEMS, toPackagingProduct } from '@/data/industryCatalog';
import { 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  Check, 
  Ruler, 
  Clock, 
  Truck, 
  Layers, 
  ChevronRight,
  Package,
  CheckCircle2,
  PhoneCall,
  Sliders
} from 'lucide-react';
import CategoryDetailClient from './CategoryDetailClient';
import JsonLd from '@/components/JsonLd';
import {
  DEFAULT_OG_IMAGE,
  buildBreadcrumbJsonLd,
  buildCollectionJsonLd,
  buildPageMetadata,
  buildProductJsonLd,
} from '@/lib/seo';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const categorySlugs = Object.keys(CATEGORIES_META).map((slug) => ({ slug }));
  const productSlugs = PACKAGING_PRODUCTS.map((p) => ({ slug: p.id }));
  return [...categorySlugs, ...productSlugs];
}

function getAllOrderableProducts(): PackagingProduct[] {
  return [...PACKAGING_PRODUCTS, ...INDUSTRY_STYLE_ITEMS.map(toPackagingProduct)];
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const meta = CATEGORIES_META[slug];
  
  if (!meta) {
    // Check if it's a single product (EP Original or Industry Style)
    const prod = getAllOrderableProducts().find(p => p.id === slug);
    if (prod) {
      return buildPageMetadata({
        title: `${prod.name} Wholesale | Executive Packs`,
        description: prod.tagline || prod.description,
        path: `/box/${prod.id}`,
        image: prod.image || DEFAULT_OG_IMAGE,
        keywords: [prod.name, prod.categoryLabel, 'custom packaging Pakistan'],
      });
    }
    return {
      title: 'Packaging Category | Executive Packs',
    };
  }

  return buildPageMetadata({
    title: meta.metaTitle,
    description: meta.metaDescription,
    path: `/${meta.slug}`,
    image: meta.heroImage || DEFAULT_OG_IMAGE,
    keywords: [meta.name, meta.h1, ...meta.keywords, 'Executive Packs Pakistan'],
  });
}

export default async function DynamicCategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const meta = CATEGORIES_META[slug];

  // If slug is not in CATEGORIES_META, check if it's a single product
  if (!meta) {
    const allProds = getAllOrderableProducts();
    const matchedProduct = allProds.find(p => p.id === slug);
    if (matchedProduct) {
      // Find related products from the same collection
      const related = allProds.filter(p => p.category === matchedProduct.category && p.id !== matchedProduct.id).slice(0, 8);
      return (
        <>
          <JsonLd
            data={buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: matchedProduct.categoryLabel, path: `/${matchedProduct.category}` },
              { name: matchedProduct.name, path: `/box/${matchedProduct.id}` },
            ])}
          />
          <JsonLd data={buildProductJsonLd(matchedProduct, `/box/${matchedProduct.id}`)} />
          <CategoryDetailClient 
            isSingleProduct={true}
            product={matchedProduct}
            relatedProducts={related}
          />
        </>
      );
    }
    notFound();
  }

  // Filter matching products for this category
  let matchedProducts: PackagingProduct[] = [];

  if (meta.targetFilter.startsWith('industry:')) {
    const indKey = meta.targetFilter.slice('industry:'.length);
    const industryMatched =
      indKey === 'all'
        ? INDUSTRY_STYLE_ITEMS
        : INDUSTRY_STYLE_ITEMS.filter((item) => item.industry === indKey);
    matchedProducts = industryMatched.map(toPackagingProduct);
  } else if (meta.targetFilter === 'all') {
    matchedProducts = PACKAGING_PRODUCTS;
  } else if (meta.targetFilter === 'printing') {
    // For printing items, show related presentation & retail luxury samples
    matchedProducts = INDUSTRY_STYLE_ITEMS.filter(
      (item) => item.industry === 'presentation' || item.industry === 'gift' || item.industry === 'retail'
    ).slice(0, 12).map(toPackagingProduct);
  } else {
    // Pure EP Originals matching by exact category
    matchedProducts = PACKAGING_PRODUCTS.filter(p => {
      if (p.category === meta.targetFilter) return true;
      const lowerName = p.name.toLowerCase();
      return meta.keywords.some(k => lowerName.includes(k));
    });

    if (matchedProducts.length < 2) {
      const fallback = PACKAGING_PRODUCTS.filter(p => p.category === meta.targetFilter);
      matchedProducts = Array.from(new Set([...matchedProducts, ...fallback]));
    }
  }

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: meta.name, path: `/${meta.slug}` },
        ])}
      />
      <JsonLd data={buildCollectionJsonLd(meta, matchedProducts)} />
      <CategoryDetailClient 
        isSingleProduct={false}
        categoryMeta={meta}
        products={matchedProducts}
      />
    </>
  );
}
