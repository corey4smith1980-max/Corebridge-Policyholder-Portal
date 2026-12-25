import React, { useState } from 'react';
import { X } from 'lucide-react';
import { PortalPage } from '../types/portal';

interface NeedHelpDrawerProps {
  portalDomain: string;
  policyNumber: string;
  onNavigate: (page: PortalPage) => void;
}

export const NeedHelpDrawer: React.FC<NeedHelpDrawerProps> = ({
  portalDomain,
  policyNumber,
  onNavigate,
}) => {
  const [open, setOpen] = useState(false);
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackSent, setCallbackSent] = useState(false);

  const handleRequestCallback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callbackPhone.trim()) return;
    setCallbackSent(true);
  };

  return (
    <>
      {/* Exact vertical dark-gray floating tab pinned to right edge */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-0 top-1/2 -translate-y-1/2 rotate-180 z-30 bg-[#6E7278] hover:bg-[#585C62] text-white text-[11.5px] font-medium px-1.5 py-3.5 rounded-r-[4px] shadow-md cursor-pointer transition-colors no-print"
        style={{ writingMode: 'vertical-rl' }}
        aria-label="Need Help"
      >
        Need Help?
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex justify-end"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-[440px] bg-white h-full shadow-2xl flex flex-col animate-drawer-right p-7 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h2 className="text-[20px] font-semibold text-[#001259]">
                Policyholder Support
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-slate-500 hover:text-[#001259] cursor-pointer"
                aria-label="Close help drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="pt-5 space-y-5 text-[13.5px] text-[#222A35]">
              <div className="bg-[#F2F5F9] p-4">
                <div className="font-semibold text-[#001259]">
                  Active Policy Reference
                </div>
                <div className="text-[12.5px] text-[#556070] mt-1 tabular-nums">
                  Policy #{policyNumber} · {portalDomain}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="font-semibold text-[#001259]">Quick Answers</div>
                <div className="border-b border-slate-200 pb-2.5">
                  <div className="font-semibold text-[13px]">
                    When do payment frequency changes take effect?
                  </div>
                  <p className="text-[12.5px] text-[#556070] mt-1">
                    Updates apply starting with your next scheduled billing cycle after electronic authorization.
                  </p>
                </div>
                <div className="border-b border-slate-200 pb-2.5">
                  <div className="font-semibold text-[13px]">
                    Which payment methods are supported?
                  </div>
                  <p className="text-[12.5px] text-[#556070] mt-1">
                    You may enroll in Bank Draft (ACH), Credit Card (Visa, Mastercard, Discover, Amex), or Direct Billing statements.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <div className="font-semibold text-[#001259] mb-2">
                  Request a Servicing Callback
                </div>
                {callbackSent ? (
                  <div className="bg-[#F2F5F9] border border-[#1E8E5A]/30 p-3 text-[12.5px] text-[#1E8E5A] font-medium">
                    Callback request registered for {callbackPhone}. A representative from {portalDomain} will contact you during business hours.
                  </div>
                ) : (
                  <form onSubmit={handleRequestCallback} className="space-y-3">
                    <input
                      type="tel"
                      placeholder="Enter phone number"
                      value={callbackPhone}
                      onChange={(e) => setCallbackPhone(e.target.value)}
                      className="w-full border border-slate-300 px-3 py-2 text-[13px] focus:outline-none focus:border-[#001259]"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-full bg-[#001259] text-white text-[12px] font-bold uppercase tracking-wide hover:bg-[#001E7A] cursor-pointer"
                    >
                      REQUEST CALLBACK
                    </button>
                  </form>
                )}
              </div>

              <div className="pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onNavigate('contact');
                  }}
                  className="text-[12.5px] font-bold text-[#0056B3] uppercase hover:underline cursor-pointer"
                >
                  GO TO FULL CONTACT CENTER
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
