import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  CustomerConfig,
  PaymentFrequency,
  PaymentMethodType,
} from '../types/portal';
import { calculateFrequencyAmounts } from '../utils/portalStorage';

interface CustomerSetupModalProps {
  isOpen: boolean;
  isConfigured: boolean;
  customer: CustomerConfig;
  currentFrequency: PaymentFrequency;
  currentMethodType: PaymentMethodType;
  onSave: (
    customer: CustomerConfig,
    frequency: PaymentFrequency,
    methodType: PaymentMethodType
  ) => void;
  onResetBlank: () => void;
  onClose: () => void;
}

export const CustomerSetupModal: React.FC<CustomerSetupModalProps> = ({
  isOpen,
  isConfigured,
  customer,
  currentFrequency,
  currentMethodType,
  onSave,
  onResetBlank,
  onClose,
}) => {
  const [insuredName, setInsuredName] = useState(isConfigured ? customer.insuredName : '');
  const [policyNumber, setPolicyNumber] = useState(isConfigured ? customer.policyNumber : '');
  const [portalDomain, setPortalDomain] = useState(isConfigured ? customer.portalDomain : '');
  const [planName, setPlanName] = useState(isConfigured ? customer.planName : '');
  const [coverageAmount, setCoverageAmount] = useState(
    isConfigured && customer.coverageAmount > 0 ? String(customer.coverageAmount) : ''
  );
  const [annualPremium, setAnnualPremium] = useState(
    isConfigured && customer.frequencyAmounts.annual > 0
      ? String(customer.frequencyAmounts.annual)
      : ''
  );
  const [customOverrides, setCustomOverrides] = useState(false);
  const [semiAnnualInput, setSemiAnnualInput] = useState(
    isConfigured && customer.frequencyAmounts['semi-annual'] > 0
      ? String(customer.frequencyAmounts['semi-annual'])
      : ''
  );
  const [quarterlyInput, setQuarterlyInput] = useState(
    isConfigured && customer.frequencyAmounts.quarterly > 0
      ? String(customer.frequencyAmounts.quarterly)
      : ''
  );
  const [monthlyInput, setMonthlyInput] = useState(
    isConfigured && customer.frequencyAmounts.monthly > 0
      ? String(customer.frequencyAmounts.monthly)
      : ''
  );
  const [email, setEmail] = useState(isConfigured ? customer.email : '');
  const [phone, setPhone] = useState(isConfigured ? customer.phone : '');
  const [address, setAddress] = useState(isConfigured ? customer.address : '');
  const [selectedFrequency, setSelectedFrequency] = useState<PaymentFrequency>(currentFrequency);
  const [selectedMethodType, setSelectedMethodType] =
    useState<PaymentMethodType>(currentMethodType);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const parsedAnnual = parseFloat(annualPremium);
  const derivedAmounts =
    Number.isFinite(parsedAnnual) && parsedAnnual > 0
      ? calculateFrequencyAmounts(parsedAnnual)
      : { annual: 0, 'semi-annual': 0, quarterly: 0, monthly: 0 };

  const handleAnnualChange = (val: string) => {
    setAnnualPremium(val);
    if (!customOverrides) {
      const n = parseFloat(val);
      if (Number.isFinite(n) && n > 0) {
        const calc = calculateFrequencyAmounts(n);
        setSemiAnnualInput(calc['semi-annual'].toFixed(2));
        setQuarterlyInput(calc.quarterly.toFixed(2));
        setMonthlyInput(calc.monthly.toFixed(2));
      } else {
        setSemiAnnualInput('');
        setQuarterlyInput('');
        setMonthlyInput('');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = insuredName.trim();
    const cleanPolicy = policyNumber.trim();
    const cleanDomain = portalDomain
      .trim()
      .replace(/^https?:\/\//i, '')
      .replace(/\/+$/, '');
    const cleanAnnual = parseFloat(annualPremium);
    const cleanCoverage = parseFloat(coverageAmount || '0');

    if (!cleanName) {
      setError('Please enter the custom insured customer name.');
      return;
    }
    if (!cleanPolicy) {
      setError('Please enter the custom policy number.');
      return;
    }
    if (!cleanDomain || !cleanDomain.includes('.')) {
      setError('Please enter a valid updated portal domain (e.g., portal.yourcompany.com).');
      return;
    }
    if (cleanDomain.toLowerCase().includes('corebridgefinancial.com')) {
      setError('Please enter an updated custom domain instead of corebridgefinancial.com.');
      return;
    }
    if (!Number.isFinite(cleanAnnual) || cleanAnnual <= 0) {
      setError('Please enter a valid annual premium amount greater than $0.');
      return;
    }

    const baseCalc = calculateFrequencyAmounts(cleanAnnual);
    const semiVal = customOverrides ? parseFloat(semiAnnualInput) : baseCalc['semi-annual'];
    const quartVal = customOverrides ? parseFloat(quarterlyInput) : baseCalc.quarterly;
    const monthVal = customOverrides ? parseFloat(monthlyInput) : baseCalc.monthly;

    if (
      !Number.isFinite(semiVal) ||
      semiVal <= 0 ||
      !Number.isFinite(quartVal) ||
      quartVal <= 0 ||
      !Number.isFinite(monthVal) ||
      monthVal <= 0
    ) {
      setError('All payment frequency amounts must be greater than $0.');
      return;
    }

    const today = new Date();
    const defaultNextDue = new Date(today.getFullYear(), today.getMonth() + 1, 15)
      .toISOString()
      .slice(0, 10);

    onSave(
      {
        insuredName: cleanName.toUpperCase(),
        policyNumber: cleanPolicy,
        planName: planName.trim() || 'Term Life Policy',
        coverageAmount: Number.isFinite(cleanCoverage) && cleanCoverage > 0 ? cleanCoverage : 250000,
        issueDate: customer.issueDate || today.toISOString().slice(0, 10),
        nextDueDate: customer.nextDueDate || defaultNextDue,
        email: email.trim() || `policyholder@${cleanDomain}`,
        phone: phone.trim() || '(800) 555-0199',
        address: address.trim() || 'Customer Billing Address on File',
        portalDomain: cleanDomain,
        frequencyAmounts: {
          annual: Number(cleanAnnual.toFixed(2)),
          'semi-annual': Number(semiVal.toFixed(2)),
          quarterly: Number(quartVal.toFixed(2)),
          monthly: Number(monthVal.toFixed(2)),
        },
      },
      selectedFrequency,
      selectedMethodType
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-[820px] shadow-2xl border border-slate-200 my-6">
        <div className="px-7 py-5 border-b border-slate-200 flex items-center justify-between bg-[#000D52] text-white">
          <div>
            <h2 className="text-[20px] font-semibold tracking-tight">
              {isConfigured ? 'Edit Customer & Domain Info' : 'Custom Customer & Domain Setup'}
            </h2>
            <p className="text-[12.5px] text-slate-200 mt-0.5">
              Enter custom insured details, policy number, payment amounts, and your updated portal domain.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-white/80 hover:text-white cursor-pointer"
            aria-label="Close setup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="border border-[#C62828]/30 bg-red-50 text-[#C62828] px-4 py-2.5 text-[13px] font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column 1: Customer & Domain */}
            <div className="bg-[#F2F5F9] p-5 space-y-3.5">
              <div className="text-[15px] font-semibold text-[#001259] pb-2 border-b border-[#D8E1EC]">
                Policyholder &amp; Updated Domain
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                  Insured Full Name *
                </label>
                <input
                  type="text"
                  value={insuredName}
                  onChange={(e) => setInsuredName(e.target.value)}
                  placeholder="Enter customer full name"
                  className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#001259]"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                  Policy Number *
                </label>
                <input
                  type="text"
                  value={policyNumber}
                  onChange={(e) => setPolicyNumber(e.target.value)}
                  placeholder="Enter policy number"
                  className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px] tabular-nums focus:outline-none focus:border-[#001259]"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                  Updated Portal Domain *
                </label>
                <input
                  type="text"
                  value={portalDomain}
                  onChange={(e) => setPortalDomain(e.target.value)}
                  placeholder="e.g., portal.yourcompany.com"
                  className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px] focus:outline-none focus:border-[#001259]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                    Plan Name
                  </label>
                  <input
                    type="text"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="e.g., Term 20"
                    className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13px] focus:outline-none focus:border-[#001259]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                    Coverage ($)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    step="1000"
                    value={coverageAmount}
                    onChange={(e) => setCoverageAmount(e.target.value)}
                    placeholder="250000"
                    className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13px] tabular-nums focus:outline-none focus:border-[#001259]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="customer@domain.com"
                    className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13px] focus:outline-none focus:border-[#001259]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 000-0000"
                    className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13px] tabular-nums focus:outline-none focus:border-[#001259]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                  Mailing Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, City, State, ZIP"
                  className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13px] focus:outline-none focus:border-[#001259]"
                />
              </div>
            </div>

            {/* Column 2: Payment Amounts & Frequency */}
            <div className="bg-[#F2F5F9] p-5 space-y-3.5">
              <div className="text-[15px] font-semibold text-[#001259] pb-2 border-b border-[#D8E1EC]">
                Premium Amounts &amp; Schedule
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                  Annual Premium ($) *
                </label>
                <input
                  type="number"
                  min="12"
                  step="0.01"
                  value={annualPremium}
                  onChange={(e) => handleAnnualChange(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px] tabular-nums focus:outline-none focus:border-[#001259]"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-[#222A35]">
                  Installment Amounts
                </span>
                <label className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0056B3] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customOverrides}
                    onChange={(e) => setCustomOverrides(e.target.checked)}
                    className="accent-[#001259]"
                  />
                  Customize each
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11.5px] text-[#556070] mb-1">Semi-annual</label>
                  <input
                    type="number"
                    step="0.01"
                    disabled={!customOverrides}
                    value={
                      customOverrides
                        ? semiAnnualInput
                        : derivedAmounts['semi-annual']
                        ? derivedAmounts['semi-annual'].toFixed(2)
                        : ''
                    }
                    onChange={(e) => setSemiAnnualInput(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-white disabled:bg-slate-100 border border-[#C6D2E1] px-2.5 py-2 text-[13px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] text-[#556070] mb-1">Quarterly</label>
                  <input
                    type="number"
                    step="0.01"
                    disabled={!customOverrides}
                    value={
                      customOverrides
                        ? quarterlyInput
                        : derivedAmounts.quarterly
                        ? derivedAmounts.quarterly.toFixed(2)
                        : ''
                    }
                    onChange={(e) => setQuarterlyInput(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-white disabled:bg-slate-100 border border-[#C6D2E1] px-2.5 py-2 text-[13px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] text-[#556070] mb-1">Monthly</label>
                  <input
                    type="number"
                    step="0.01"
                    disabled={!customOverrides}
                    value={
                      customOverrides
                        ? monthlyInput
                        : derivedAmounts.monthly
                        ? derivedAmounts.monthly.toFixed(2)
                        : ''
                    }
                    onChange={(e) => setMonthlyInput(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-white disabled:bg-slate-100 border border-[#C6D2E1] px-2.5 py-2 text-[13px] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1.5">
                  Active Payment Frequency
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['annual', 'semi-annual', 'quarterly', 'monthly'] as PaymentFrequency[]).map(
                    (f) => (
                      <label
                        key={f}
                        className="flex items-center gap-2 bg-white border border-[#D8E1EC] px-2.5 py-1.5 text-[12.5px] cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="modalFreq"
                          className="cb-radio"
                          checked={selectedFrequency === f}
                          onChange={() => setSelectedFrequency(f)}
                        />
                        <span className="capitalize">{f}</span>
                      </label>
                    )
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1.5">
                  Active Payment Method
                </label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'direct-billing', label: 'Direct Billing' },
                      { id: 'credit-card', label: 'Credit Card' },
                      { id: 'bank-draft', label: 'Bank Draft' },
                    ] as const
                  ).map((m) => (
                    <label
                      key={m.id}
                      className="flex items-center gap-2 bg-white border border-[#D8E1EC] px-2.5 py-1.5 text-[12.5px] cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="modalMethod"
                        className="cb-radio"
                        checked={selectedMethodType === m.id}
                        onChange={() => setSelectedMethodType(m.id)}
                      />
                      <span>{m.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-3 pt-2 border-t border-slate-200">
            <div>
              {isConfigured && (
                <button
                  type="button"
                  onClick={onResetBlank}
                  className="text-[12.5px] font-semibold text-[#C62828] hover:underline cursor-pointer"
                >
                  Clear &amp; Reset to Blank
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[12.5px] font-bold uppercase tracking-wide hover:bg-slate-50 cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="px-7 py-2 rounded-full bg-[#001259] text-white text-[12.5px] font-bold uppercase tracking-wide hover:bg-[#001E7A] cursor-pointer"
              >
                SAVE &amp; APPLY
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
