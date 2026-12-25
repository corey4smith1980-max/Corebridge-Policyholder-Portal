import React, { useState } from 'react';
import { Check, Printer } from 'lucide-react';
import {
  PaymentFrequency,
  PaymentMethodType,
  PortalPage,
  PortalState,
  SavedBankAccount,
  SavedCard,
} from '../types/portal';
import {
  formatCurrency,
  generateReferenceCode,
  getFrequencyLabel,
  getMethodDisplayLabel,
} from '../utils/portalStorage';
import { PaymentDrawers } from './PaymentDrawers';

interface ChangePaymentFrequencyViewProps {
  state: PortalState;
  onNavigate: (page: PortalPage) => void;
  onOpenCustomerSetup: () => void;
  onAddCard: (card: SavedCard) => void;
  onDeleteCard: (cardId: string) => void;
  onAddBankAccount: (bank: SavedBankAccount) => void;
  onDeleteBankAccount: (bankId: string) => void;
  onCommitFrequencyChange: (
    newFrequency: PaymentFrequency,
    newMethodType: PaymentMethodType,
    cardId: string | null,
    bankId: string | null,
    referenceCode: string
  ) => void;
}

export const ChangePaymentFrequencyView: React.FC<ChangePaymentFrequencyViewProps> = ({
  state,
  onNavigate,
  onOpenCustomerSetup,
  onAddCard,
  onDeleteCard,
  onAddBankAccount,
  onDeleteBankAccount,
  onCommitFrequencyChange,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [draftFrequency, setDraftFrequency] = useState<PaymentFrequency>(state.currentFrequency);
  const [draftMethodType, setDraftMethodType] = useState<PaymentMethodType>(
    state.currentMethodType
  );
  const [draftCardId, setDraftCardId] = useState<string | null>(state.selectedCardId);
  const [draftBankId, setDraftBankId] = useState<string | null>(state.selectedBankId);
  const [billingDay, setBillingDay] = useState<string>('15th of the month');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [step1Error, setStep1Error] = useState<string | null>(null);

  // Step 2 Authorization state
  const [consentChecked, setConsentChecked] = useState(false);
  const [signatureInput, setSignatureInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [confirmationRef, setConfirmationRef] = useState<string>('');

  const selectedCard = state.savedCards.find((c) => c.id === draftCardId);
  const selectedBank = state.savedBankAccounts.find((b) => b.id === draftBankId);

  const methodSummary = getMethodDisplayLabel(draftMethodType, selectedCard, selectedBank);
  const { customer } = state;

  const frequencyRows: { id: PaymentFrequency; prefix: string; amount: number }[] = [
    { id: 'annual', prefix: 'Annual payments of', amount: customer.frequencyAmounts.annual },
    {
      id: 'semi-annual',
      prefix: 'Semi-annual payments of',
      amount: customer.frequencyAmounts['semi-annual'],
    },
    {
      id: 'quarterly',
      prefix: 'Quarterly payments of',
      amount: customer.frequencyAmounts.quarterly,
    },
    {
      id: 'monthly',
      prefix: 'Monthly payments of',
      amount: customer.frequencyAmounts.monthly,
    },
  ];

  const handleStep1Continue = () => {
    if (draftMethodType === 'credit-card' && !selectedCard) {
      setStep1Error('Please add or select a Credit Card under Add/Update Payment Details.');
      return;
    }
    if (draftMethodType === 'bank-draft' && !selectedBank) {
      setStep1Error('Please add or select a Bank Account under Add/Update Payment Details.');
      return;
    }
    setStep1Error(null);
    setStep(2);
  };

  const handleAuthorizeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentChecked) {
      setAuthError('Please check the electronic authorization box to continue.');
      return;
    }
    if (!signatureInput.trim()) {
      setAuthError('Please enter your electronic signature (full name).');
      return;
    }
    setAuthError(null);
    const refCode = generateReferenceCode('CBF');
    setConfirmationRef(refCode);
    onCommitFrequencyChange(draftFrequency, draftMethodType, draftCardId, draftBankId, refCode);
    setStep(3);
  };

  return (
    <div className="flex-1 flex flex-col relative min-h-[680px]">
      {/* Deep Royal Navy Hero Banner matching Screenshot 2 */}
      <section className="bg-[#000D52] text-white py-9 px-6">
        <div className="max-w-[960px] mx-auto text-center">
          <h1 className="text-[30px] md:text-[34px] font-medium tracking-tight">
            Change Payment Frequency
          </h1>
          <div className="text-[14px] text-white/95 mt-2.5 flex items-center justify-center flex-wrap gap-x-2 gap-y-1">
            <button
              type="button"
              onClick={() =>
                state.isConfigured ? onNavigate('policy-details') : onOpenCustomerSetup()
              }
              className="underline underline-offset-4 hover:text-slate-200 cursor-pointer tabular-nums"
            >
              Policy #: {customer.policyNumber || 'Not Set'}
            </button>
            <span aria-hidden="true">|</span>
            <span>Insured: {customer.insuredName || 'Not Set'}</span>
            {!state.isConfigured && (
              <>
                <span aria-hidden="true">|</span>
                <button
                  type="button"
                  onClick={onOpenCustomerSetup}
                  className="underline underline-offset-4 text-sky-200 hover:text-white font-semibold cursor-pointer"
                >
                  Enter Customer &amp; Domain Info
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <section className="flex-1 bg-white py-9 px-6">
        {/* 3-Step Horizontal Stepper matching Screenshot 2 */}
        <div className="max-w-[660px] mx-auto mb-10">
          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-start">
            {/* Step 1 */}
            <div className="flex flex-col items-center text-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-bold border-2 transition-colors ${
                  step === 1
                    ? 'border-[#16489D] bg-white text-[#16489D]'
                    : 'border-[#001259] bg-[#001259] text-white'
                }`}
              >
                {step > 1 ? <Check className="w-4 h-4 stroke-[2.5]" /> : '1'}
              </div>
              <span
                className={`text-[13px] mt-2 leading-snug ${
                  step >= 1 ? 'font-bold text-[#002060]' : 'text-[#556070]'
                }`}
              >
                Specify Payment
                <br />
                Frequency/Method
              </span>
            </div>

            {/* Connector 1-2 */}
            <div
              className={`h-[2px] w-20 sm:w-32 mt-[13px] ${
                step > 1 ? 'bg-[#001259]' : 'bg-[#BCCCE3]'
              }`}
            />

            {/* Step 2 */}
            <div className="flex flex-col items-center text-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-bold border-2 transition-colors ${
                  step === 2
                    ? 'border-[#16489D] bg-white text-[#16489D]'
                    : step > 2
                    ? 'border-[#001259] bg-[#001259] text-white'
                    : 'border-[#E2E8F0] bg-[#E2E8F0] text-white'
                }`}
              >
                {step > 2 ? <Check className="w-4 h-4 stroke-[2.5]" /> : '2'}
              </div>
              <span
                className={`text-[13px] mt-2 whitespace-nowrap ${
                  step >= 2 ? 'font-bold text-[#002060]' : 'font-semibold text-[#002060]'
                }`}
              >
                Review and Authorize
              </span>
            </div>

            {/* Connector 2-3 */}
            <div
              className={`h-[2px] w-20 sm:w-32 mt-[13px] ${
                step > 2 ? 'bg-[#001259]' : 'bg-[#BCCCE3]'
              }`}
            />

            {/* Step 3 */}
            <div className="flex flex-col items-center text-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-bold border-2 transition-colors ${
                  step === 3
                    ? 'border-[#001259] bg-[#001259] text-white'
                    : 'border-[#E2E8F0] bg-[#E2E8F0] text-white'
                }`}
              >
                {step === 3 ? <Check className="w-4 h-4 stroke-[2.5]" /> : '3'}
              </div>
              <span className="text-[13px] mt-2 font-semibold text-[#002060] whitespace-nowrap">
                Confirmation
              </span>
            </div>
          </div>
        </div>

        {/* STEP 1: Select Frequency & Specify Payment Method */}
        {step === 1 && (
          <div className="max-w-[920px] mx-auto">
            {step1Error && (
              <div className="mb-5 border border-[#C62828]/30 bg-red-50 text-[#C62828] px-4 py-3 text-[13px] font-medium">
                {step1Error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Left Card */}
              <div className="bg-[#F2F5F9] p-8 md:p-9">
                <h2 className="text-[18px] font-semibold text-[#001259] pb-4 border-b border-[#D8E1EC]">
                  Select Frequency and Amount
                </h2>

                <div className="mt-6 space-y-5">
                  {frequencyRows.map((row) => (
                    <label
                      key={row.id}
                      className="flex items-center gap-3.5 cursor-pointer text-[14px] text-[#374151]"
                    >
                      <input
                        type="radio"
                        name="paymentFrequency"
                        className="cb-radio"
                        checked={draftFrequency === row.id}
                        onChange={() => setDraftFrequency(row.id)}
                      />
                      <span>
                        {row.prefix}
                        <strong className="font-bold text-[#111827] tabular-nums ml-1">
                          {formatCurrency(row.amount)}
                        </strong>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Right Card */}
              <div className="bg-[#F2F5F9] p-8 md:p-9 flex flex-col">
                <h2 className="text-[18px] font-semibold text-[#001259] pb-4 border-b border-[#D8E1EC]">
                  Specify Payment Method and Date
                </h2>

                <div className="mt-6 space-y-5">
                  <div>
                    <div className="text-[13.5px] font-semibold text-[#374151]">
                      Payment Method
                    </div>
                    <div className="text-[13.5px] text-[#374151] mt-1 tabular-nums">
                      {methodSummary}
                    </div>
                  </div>

                  {draftMethodType !== 'direct-billing' && (
                    <div>
                      <label className="block text-[12.5px] font-semibold text-[#374151] mb-1">
                        Preferred Draft Date
                      </label>
                      <select
                        value={billingDay}
                        onChange={(e) => setBillingDay(e.target.value)}
                        className="bg-white border border-[#C6D2E1] px-3 py-2 text-[13px] text-[#222A35] focus:outline-none focus:border-[#001259]"
                      >
                        <option value="1st of the month">1st of the month</option>
                        <option value="10th of the month">10th of the month</option>
                        <option value="15th of the month">15th of the month</option>
                        <option value="25th of the month">25th of the month</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setStep1Error(null);
                        setDrawerOpen(true);
                      }}
                      className="text-[12.5px] font-bold text-[#0056B3] uppercase tracking-wide hover:underline cursor-pointer"
                    >
                      ADD/UPDATE PAYMENT DETAILS
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Centered BACK & CONTINUE pill buttons */}
            <div className="flex items-center justify-center gap-4 mt-10">
              <button
                type="button"
                onClick={() => onNavigate('overview')}
                className="min-w-[116px] px-7 py-2.5 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[13px] font-bold uppercase tracking-wide hover:bg-slate-50 transition-colors cursor-pointer"
              >
                BACK
              </button>
              <button
                type="button"
                onClick={handleStep1Continue}
                className="min-w-[136px] px-8 py-2.5 rounded-full bg-[#001259] text-white text-[13px] font-bold uppercase tracking-wide hover:bg-[#001E7A] transition-colors cursor-pointer"
              >
                CONTINUE
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Review and Authorize */}
        {step === 2 && (
          <form onSubmit={handleAuthorizeSubmit} className="max-w-[920px] mx-auto">
            <div className="bg-[#F2F5F9] p-8 md:p-9">
              <h2 className="text-[18px] font-semibold text-[#001259] pb-4 border-b border-[#D8E1EC]">
                Review Your Payment Schedule Change
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pb-6 border-b border-[#D8E1EC]">
                <div>
                  <div className="text-[12px] uppercase tracking-wide font-semibold text-[#556070]">
                    Previous Selection
                  </div>
                  <div className="mt-2 space-y-1.5 text-[14px] text-[#374151]">
                    <div>
                      Frequency:{' '}
                      <span className="font-semibold">
                        {getFrequencyLabel(state.currentFrequency)}
                      </span>
                    </div>
                    <div className="tabular-nums">
                      Amount:{' '}
                      <span className="font-semibold">
                        {formatCurrency(customer.frequencyAmounts[state.currentFrequency])}
                      </span>
                    </div>
                    <div>
                      Method:{' '}
                      <span className="font-semibold">
                        {getMethodDisplayLabel(
                          state.currentMethodType,
                          state.savedCards.find((c) => c.id === state.selectedCardId),
                          state.savedBankAccounts.find((b) => b.id === state.selectedBankId)
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-[12px] uppercase tracking-wide font-semibold text-[#0056B3]">
                    Updated Selection
                  </div>
                  <div className="mt-2 space-y-1.5 text-[14px] text-[#001259]">
                    <div>
                      Frequency:{' '}
                      <span className="font-bold">{getFrequencyLabel(draftFrequency)}</span>
                    </div>
                    <div className="tabular-nums">
                      Amount:{' '}
                      <span className="font-bold">
                        {formatCurrency(customer.frequencyAmounts[draftFrequency])}
                      </span>
                    </div>
                    <div className="tabular-nums">
                      Method: <span className="font-bold">{methodSummary}</span>
                    </div>
                    {draftMethodType !== 'direct-billing' && (
                      <div>
                        Schedule: <span className="font-bold">{billingDay}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <label className="flex items-start gap-3 cursor-pointer text-[13.5px] text-[#222A35]">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => {
                      setConsentChecked(e.target.checked);
                      setAuthError(null);
                    }}
                    className="mt-1 accent-[#001259] w-4 h-4 shrink-0"
                  />
                  <span>
                    I authorize the updated {getFrequencyLabel(draftFrequency).toLowerCase()} billing schedule of{' '}
                    <strong className="tabular-nums">
                      {formatCurrency(customer.frequencyAmounts[draftFrequency])}
                    </strong>{' '}
                    for Policy #{customer.policyNumber} via {customer.portalDomain}, and acknowledge the electronic payment authorization terms.
                  </span>
                </label>

                <div className="max-w-[360px]">
                  <label className="block text-[13px] font-semibold text-[#001259] mb-1">
                    Electronic Signature (Type Full Name) *
                  </label>
                  <input
                    type="text"
                    value={signatureInput}
                    onChange={(e) => {
                      setSignatureInput(e.target.value);
                      setAuthError(null);
                    }}
                    placeholder={customer.insuredName}
                    className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[14px] text-[#222A35] focus:outline-none focus:border-[#001259]"
                  />
                </div>

                {authError && (
                  <p className="text-[13px] text-[#C62828] font-medium">{authError}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-w-[116px] px-7 py-2.5 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[13px] font-bold uppercase tracking-wide hover:bg-slate-50 transition-colors cursor-pointer"
              >
                BACK
              </button>
              <button
                type="submit"
                className="min-w-[176px] px-8 py-2.5 rounded-full bg-[#001259] text-white text-[13px] font-bold uppercase tracking-wide hover:bg-[#001E7A] transition-colors cursor-pointer"
              >
                AUTHORIZE &amp; SUBMIT
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Confirmation */}
        {step === 3 && (
          <div className="max-w-[920px] mx-auto">
            <div className="bg-[#F2F5F9] p-8 md:p-9">
              <div className="flex items-center justify-between flex-wrap gap-4 pb-5 border-b border-[#D8E1EC]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#1E8E5A] text-white flex items-center justify-center shrink-0">
                    <Check className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h2 className="text-[20px] font-semibold text-[#001259]">
                      Payment Frequency Updated
                    </h2>
                    <p className="text-[13px] text-[#556070] tabular-nums">
                      Confirmation Reference: <strong className="text-[#222A35]">{confirmationRef}</strong> · {customer.portalDomain}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[12px] font-bold uppercase tracking-wide hover:bg-slate-50 cursor-pointer no-print"
                >
                  <Printer className="w-4 h-4" />
                  PRINT RECEIPT
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6 text-[14px]">
                <div>
                  <div className="text-[12px] text-[#556070]">Insured Policyholder</div>
                  <div className="font-semibold text-[#001259] mt-0.5">{customer.insuredName}</div>
                </div>
                <div>
                  <div className="text-[12px] text-[#556070]">Policy Number</div>
                  <div className="font-semibold text-[#001259] mt-0.5 tabular-nums">
                    {customer.policyNumber}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-[#556070]">New Payment Frequency &amp; Amount</div>
                  <div className="font-bold text-[#001259] mt-0.5 tabular-nums">
                    {getFrequencyLabel(draftFrequency)} — {formatCurrency(customer.frequencyAmounts[draftFrequency])}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-[#556070]">Payment Method</div>
                  <div className="font-semibold text-[#001259] mt-0.5 tabular-nums">
                    {methodSummary}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-[#556070]">Next Scheduled Billing Date</div>
                  <div className="font-semibold text-[#001259] mt-0.5 tabular-nums">
                    {customer.nextDueDate}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-[#556070]">Confirmation Sent To</div>
                  <div className="font-semibold text-[#001259] mt-0.5">{customer.email}</div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-4 mt-8 no-print">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-w-[146px] px-7 py-2.5 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[13px] font-bold uppercase tracking-wide hover:bg-slate-50 transition-colors cursor-pointer"
              >
                MODIFY AGAIN
              </button>
              <button
                type="button"
                onClick={() => onNavigate('overview')}
                className="min-w-[180px] px-8 py-2.5 rounded-full bg-[#001259] text-white text-[13px] font-bold uppercase tracking-wide hover:bg-[#001E7A] transition-colors cursor-pointer"
              >
                RETURN TO OVERVIEW
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Slide-Over Payment Drawers */}
      {drawerOpen && (
        <PaymentDrawers
          isOpen={drawerOpen}
          defaultCardholderName={customer.insuredName}
          initialMethodType={draftMethodType}
          initialCardId={draftCardId}
          initialBankId={draftBankId}
          savedCards={state.savedCards}
          savedBankAccounts={state.savedBankAccounts}
          onClose={() => setDrawerOpen(false)}
          onAddCard={onAddCard}
          onDeleteCard={onDeleteCard}
          onAddBankAccount={onAddBankAccount}
          onDeleteBankAccount={onDeleteBankAccount}
          onConfirmSelection={(methodType, cardId, bankId) => {
            setDraftMethodType(methodType);
            setDraftCardId(cardId);
            setDraftBankId(bankId);
            setDrawerOpen(false);
          }}
        />
      )}
    </div>
  );
};
