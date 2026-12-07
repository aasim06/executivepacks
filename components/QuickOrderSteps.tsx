import React from 'react';
import Link from 'next/link';
import { PackageCheck, UploadCloud, Truck, ArrowRight, MessageCircle } from 'lucide-react';

const STEPS = [
  {
    num: '1',
    title: 'Pick Your Box or Bag',
    desc: 'Choose any packaging style from our catalog or 23 industry designs.',
    icon: PackageCheck,
  },
  {
    num: '2',
    title: 'Pick Size, Quantity & Design',
    desc: 'Upload your logo — no design yet? Our team prepares a free preview for you.',
    icon: UploadCloud,
  },
  {
    num: '3',
    title: 'Place Order in 1 Minute',
    desc: 'Order directly online or on WhatsApp — delivered safely across Pakistan.',
    icon: Truck,
  },
];

export default function QuickOrderSteps() {
  return (
    <section
      aria-label="How Ordering Works"
      className="w-full overflow-x-clip bg-[#EEF4FF] border-t border-b border-slate-200/80 py-6 sm:py-8"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          {/* 3-Step Friendly Visual Flow */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5 flex-1">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#011C6B] text-[#3CD4FB] flex items-center justify-center shrink-0 font-black text-sm shadow-xs">
                    {step.num}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#041238] flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5 text-[#0058D4] shrink-0" />
                      <span>{step.title}</span>
                    </h3>
                    <p className="text-[11px] sm:text-xs text-slate-600 mt-0.5 leading-snug font-medium">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Instant Order Action Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <a
              href="https://wa.me/923373714845?text=Hello%20Executive%20Packs!%20Mujhe%20custom%20boxes%20order%20karne%20ke%20liye%20madad%20chahiye."
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order on WhatsApp</span>
            </a>
            <Link
              href="/order"
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-[#011C6B] hover:bg-[#0058D4] text-white font-extrabold text-xs shadow-md transition whitespace-nowrap"
            >
              <span>Start Easy Order</span>
              <ArrowRight className="w-4 h-4 text-[#3CD4FB]" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
