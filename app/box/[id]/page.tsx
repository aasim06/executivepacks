import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { PACKAGING_PRODUCTS, PackagingProduct } from '@/data/categories';
import { toPackagingProduct } from '@/data/industryCatalog';
import { getServerIndustryStyleItems } from '@/lib/serverSiteCms';
import JsonLd from '@/components/JsonLd';
import { SITE_URL, buildBreadcrumbJsonLd, buildProductJsonLd } from '@/lib/seo';
import { ArrowLeft, ArrowRight, Check, Clock, MessageCircle, Ruler, ShieldCheck } from 'lucide-react';

function findPackagingProductById(rawId: string): PackagingProduct | null {
  const decodedId = decodeURIComponent(rawId);
  const directMatch = PACKAGING_PRODUCTS.find((p) => p.id === decodedId);
  if (directMatch) return directMatch;

  const industryMatch = getServerIndustryStyleItems().find((item) => item.id === decodedId);
  if (industryMatch) return toPackagingProduct(industryMatch);

  return null;
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const product = findPackagingProductById(params.id);
  if (!product) {
    return {
      title: 'Packaging Box Not Found | Executive Packs',
    };
  }

  const headersList = headers();
  const host = headersList.get('x-forwarded-host') || headersList.get('host');
  const proto = headersList.get('x-forwarded-proto') || 'https';
  const metadataBase = host ? new URL(`${proto}://${host}`) : new URL(SITE_URL);

  const title = `${product.name} | Executive Packs`;
  const description = `${product.categoryLabel} • Standard Size: ${product.dimensions.standard} • MOQ: ${product.moq} pcs • Direct Factory WhatsApp Order`;
  const canonicalPath = `/box/${product.id}`;

  return {
    metadataBase,
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      type: 'website',
      images: [
        {
          url: product.image,
          width: 1200,
          height: 900,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [product.image],
    },
  };
}

export default function BoxPreviewPage({ params }: { params: { id: string } }) {
  const product = findPackagingProductById(params.id);
  if (!product) {
    notFound();
  }

  const whatsappDirectUrl = `https://wa.me/923373714845?text=${encodeURIComponent(
    `Assalam-o-Alaikum Executive Packs! I want to order this box:\n- Box: ${product.name} (${product.categoryLabel})\n- Standard Size: ${product.dimensions.standard}\n- Minimum Order: ${product.moq} pcs`
  )}`;

  return (
    <main className="min-h-screen bg-[#F5F8FF] text-[#071330]">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: product.categoryLabel, path: `/${product.category}` },
          { name: product.name, path: `/box/${product.id}` },
        ])}
      />
      <JsonLd data={buildProductJsonLd(product, `/box/${product.id}`)} />
      <Navbar />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0039A2] hover:underline whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Back to All Packaging Designs</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 bg-[#EEF4FF] p-6 sm:p-8 flex flex-col items-center justify-center gap-4 border-b lg:border-b-0 lg:border-r border-slate-200">
            <div className="w-full max-w-md aspect-[4/3] rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {product.hoverImage && product.hoverImage !== product.image && (
              <div className="w-full max-w-md aspect-[4/3] rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.hoverImage}
                  alt={`${product.name} inside view`}
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}
          </div>

          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono font-bold text-[#0039A2] uppercase tracking-wider bg-[#E6F4FF] px-2.5 py-1 rounded-md border border-[#BAE6FD]">
                  {product.categoryLabel}
                </span>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {product.badge}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#041238] tracking-tight leading-snug">
                {product.name}
              </h1>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-[#F5F8FF] border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Standard Size
                  </span>
                  <span className="text-xs font-mono font-bold text-[#041238] flex items-center gap-1.5">
                    <Ruler className="w-3.5 h-3.5 text-[#0058D4] shrink-0" />
                    <span>{product.dimensions.standard}</span>
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F5F8FF] border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                    Lead Time &amp; MOQ
                  </span>
                  <span className="text-xs font-bold text-[#041238] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#0058D4] shrink-0" />
                    <span>From {product.moq} pcs • {product.leadTime}</span>
                  </span>
                </div>
              </div>

              {product.features && product.features.length > 0 && (
                <ul className="space-y-1.5 pt-2">
                  {product.features.slice(0, 3).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-200">
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href={`/order?productId=${encodeURIComponent(product.id)}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#0039A2] hover:bg-[#0058D4] text-white font-bold text-xs uppercase tracking-wider shadow-md transition whitespace-nowrap shrink-0"
                >
                  <span>Order This Box</span>
                  <ArrowRight className="w-4 h-4 text-[#3CD4FB] shrink-0" />
                </Link>

                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20b858] text-white font-bold text-xs uppercase tracking-wider shadow-md transition whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Direct WhatsApp</span>
                </a>
              </div>

              <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Factory-Direct Manufacturing • Free 1:1 CAD Dieline Proof</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
