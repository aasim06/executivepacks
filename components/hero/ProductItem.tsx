'use client';

import React from 'react';
import Image from 'next/image';
import type { ShowcaseBoxItem } from '@/components/hero/types';

interface ProductItemProps {
  box: ShowcaseBoxItem;
  index: number;
  setBoxRef: (el: HTMLDivElement | null) => void;
}

const FLOAT_CLASSES = [
  'hero-float-0',
  'hero-float-1',
  'hero-float-2',
  'hero-float-3',
] as const;

export default function ProductItem({ box, index, setBoxRef }: ProductItemProps) {
  const floatClass = FLOAT_CLASSES[index % FLOAT_CLASSES.length];
  const isDataUrl = box.img.startsWith('data:');

  return (
    <div
      ref={setBoxRef}
      className="absolute left-1/2 top-1/2 w-[230px] h-[230px] -ml-[115px] -mt-[115px] will-change-transform pointer-events-none select-none"
    >
      <div className={`relative w-full h-full ${floatClass}`}>
        {/* Natural grounded studio contact shadow */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 rounded-full bg-[#00051A]/80 blur-[9px]"
          style={{
            bottom: `${box.shadowOffsetY ?? 10}px`,
            width: `${box.shadowWidthPct ?? 72}%`,
            height: '18px',
          }}
        />
        {/* Subtle electric cyan studio bounce under box */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 rounded-full blur-[14px] opacity-55"
          style={{
            bottom: '4px',
            width: '64%',
            height: '16px',
            background: 'radial-gradient(ellipse at center, rgba(60, 212, 251, 0.42), transparent 72%)',
          }}
        />

        <Image
          src={box.img}
          alt={box.name}
          width={460}
          height={460}
          priority
          draggable={false}
          unoptimized={isDataUrl}
          sizes="(max-width: 768px) 180px, 320px"
          className="relative z-10 w-full h-full object-contain filter drop-shadow-[0_16px_26px_rgba(0,6,34,0.72)]"
        />
      </div>
    </div>
  );
}
