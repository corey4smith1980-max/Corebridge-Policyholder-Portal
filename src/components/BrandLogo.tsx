import React from 'react';
import { CardBrand } from '../types/portal';

export const CorebridgeLogo: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`inline-flex items-start select-none shrink-0 ${className}`}>
      <div className="flex flex-col leading-none">
        <span className="text-[22px] font-semibold tracking-[-0.03em] text-[#001259]">
          corebridge
        </span>
        <span className="text-[11px] font-medium tracking-[-0.01em] text-[#001259] mt-[1px] pl-[1px]">
          financial
        </span>
      </div>
      {/* Signature dotted cluster burst motif to the upper right of the wordmark */}
      <svg
        width="30"
        height="24"
        viewBox="0 0 36 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="-ml-0.5 -mt-1 shrink-0"
        aria-hidden="true"
      >
        {/* Deep purple / violet / magenta / navy burst dots */}
        <circle cx="5" cy="18" r="2.1" fill="#4C1D95" />
        <circle cx="10.5" cy="15" r="2.3" fill="#6D28D9" />
        <circle cx="9" cy="21.5" r="1.8" fill="#1D4ED8" />
        <circle cx="15" cy="19" r="2.2" fill="#001259" />
        <circle cx="16.5" cy="12" r="2.4" fill="#9333EA" />
        <circle cx="12" cy="9" r="1.8" fill="#C026D3" />
        <circle cx="21" cy="15.5" r="2.1" fill="#7E22CE" />
        <circle cx="22.5" cy="9.5" r="2.2" fill="#D946EF" />
        <circle cx="18" cy="5.5" r="1.7" fill="#A855F7" />
        <circle cx="27" cy="12" r="1.9" fill="#3B82F6" />
        <circle cx="28" cy="6.5" r="1.7" fill="#EC4899" />
        <circle cx="32.5" cy="4" r="1.4" fill="#9333EA" />
        <circle cx="25.5" cy="18.5" r="1.5" fill="#1E3A8A" />
      </svg>
    </div>
  );
};

export const EmvChipIcon: React.FC = () => (
  <svg width="34" height="26" viewBox="0 0 38 28" fill="none" aria-hidden="true">
    <rect x="0.75" y="0.75" width="36.5" height="26.5" rx="4.5" fill="#E5E7EB" stroke="#9CA3AF" strokeWidth="1.2" />
    <path d="M1 10H12M26 10H37M1 18H12M26 18H37M12 1V27M26 1V27M12 14H26" stroke="#9CA3AF" strokeWidth="1.1" />
    <rect x="14" y="8" width="10" height="12" rx="2" fill="#D1D5DB" stroke="#9CA3AF" strokeWidth="1" />
  </svg>
);

export const CardNetworkLogos: React.FC<{ activeBrand?: CardBrand | null }> = ({ activeBrand }) => {
  const isHighlighted = (brand: CardBrand) => !activeBrand || activeBrand === brand;

  return (
    <div className="flex items-center gap-1.5 select-none">
      {/* VISA */}
      <div
        className={`px-1.5 py-0.5 rounded-[3px] border text-[10px] font-extrabold italic tracking-tight transition-opacity ${
          isHighlighted('VISA')
            ? 'border-slate-200 bg-white text-[#1A1F71] opacity-100'
            : 'border-slate-100 bg-slate-50 text-slate-400 opacity-35'
        }`}
      >
        VISA
      </div>

      {/* Mastercard */}
      <div
        className={`px-1 py-0.5 rounded-[3px] border flex items-center transition-opacity ${
          isHighlighted('MASTERCARD')
            ? 'border-slate-200 bg-white opacity-100'
            : 'border-slate-100 bg-slate-50 opacity-35'
        }`}
        aria-label="Mastercard"
      >
        <span className="w-3 h-3 rounded-full bg-[#EB001B] inline-block" />
        <span className="w-3 h-3 rounded-full bg-[#F79E1B] -ml-1.5 inline-block opacity-90" />
      </div>

      {/* Discover */}
      <div
        className={`px-1.5 py-0.5 rounded-[3px] border text-[7.5px] font-bold tracking-tight flex items-center gap-0.5 transition-opacity ${
          isHighlighted('DISCOVER')
            ? 'border-slate-200 bg-white text-[#111827] opacity-100'
            : 'border-slate-100 bg-slate-50 text-slate-400 opacity-35'
        }`}
      >
        <span>DISC</span>
        <span className="w-1.5 h-1.5 rounded-full bg-[#F97316] inline-block" />
        <span>VER</span>
      </div>

      {/* AMEX */}
      <div
        className={`px-1.5 py-0.5 rounded-[3px] text-[8px] font-bold tracking-tight transition-opacity ${
          isHighlighted('AMEX')
            ? 'bg-[#016FD0] text-white opacity-100'
            : 'bg-slate-200 text-slate-500 opacity-35'
        }`}
      >
        AMEX
      </div>
    </div>
  );
};
