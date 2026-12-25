import React, { useState } from 'react';
import { X } from 'lucide-react';

interface PortalFooterProps {
  portalDomain: string;
}

const LEGAL_LINKS = [
  'About Our Ads',
  'Privacy Policy',
  'Legal Notice',
  'Accessibility Statement',
  'Terms Of Use',
  'Fraud Warning',
  'Electronic Consent',
] as const;

export const PortalFooter: React.FC<PortalFooterProps> = ({ portalDomain }) => {
  const [activeLegalModal, setActiveLegalModal] = useState<string | null>(null);

  return (
    <>
      <footer className="bg-[#5F7799] text-white py-9 px-6 mt-auto no-print">
        <div className="max-w-[1160px] mx-auto">
          {/* Links row */}
          <div className="flex flex-wrap items-center gap-y-1 text-[12px] font-medium">
            {LEGAL_LINKS.map((label, idx) => (
              <React.Fragment key={label}>
                <button
                  type="button"
                  onClick={() => setActiveLegalModal(label)}
                  className="hover:underline cursor-pointer whitespace-nowrap"
                >
                  {label}
                </button>
                {idx < LEGAL_LINKS.length - 1 && (
                  <span className="mx-2.5 text-white/75" aria-hidden="true">
                    |
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          <p className="text-[11.5px] text-white/95 mt-2">
            &copy; {new Date().getFullYear()} Policyholder Services ({portalDomain}). All rights reserved.
          </p>

          <p className="text-[11px] leading-[1.6] text-white/90 mt-5 max-w-[1140px]">
            Life insurance servicing provided via {portalDomain}. Guarantees are based on the claims-paying ability of the issuing insurance company and each company is responsible for the financial obligations of its products. Products and services may not be available in all states and product features may vary by state. All policyholder account changes, payment frequency authorizations, and electronic billing enrollments submitted through {portalDomain} are subject to verification and standard policy terms. This portal is designed for policyholder account management and educational guidance, and is not intended to provide financial, legal, fiduciary, accounting or tax advice. Applicable laws and regulations are complex and subject to change. Please consult with your financial professional regarding your situation.
          </p>
        </div>
      </footer>

      {/* Legal Policy Modal */}
      {activeLegalModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white max-w-[540px] w-full shadow-2xl border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-[#001259]">{activeLegalModal}</h3>
              <button
                type="button"
                onClick={() => setActiveLegalModal(null)}
                className="p-1 text-slate-500 hover:text-[#001259] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 text-[13.5px] leading-relaxed text-[#222A35] space-y-3">
              <p>
                This <strong>{activeLegalModal}</strong> governs policyholder interactions on{' '}
                <span className="font-semibold text-[#001259]">{portalDomain}</span>.
              </p>
              <p className="text-[#556070]">
                All personal payment credentials, bank draft authorizations, and policy billing updates entered within this portal are transmitted securely for account administration. Electronic Consent applies to policy statements, billing confirmations, and frequency change disclosures delivered via {portalDomain}.
              </p>
            </div>
            <div className="px-6 py-4 bg-[#F2F5F9] flex justify-end">
              <button
                type="button"
                onClick={() => setActiveLegalModal(null)}
                className="px-6 py-2 rounded-full bg-[#001259] text-white text-[12px] font-bold uppercase tracking-wide hover:bg-[#001E7A] cursor-pointer"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
