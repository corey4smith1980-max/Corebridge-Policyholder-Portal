import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  FileText,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import {
  Beneficiary,
  PaymentMethodType,
  PolicyDocument,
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

interface SharedPortalPageProps {
  state: PortalState;
  onNavigate: (page: PortalPage) => void;
  onEditCustomer: () => void;
}

const PageHeroBanner: React.FC<{
  title: string;
  policyNumber: string;
  insuredName: string;
  onPolicyClick: () => void;
}> = ({ title, policyNumber, insuredName, onPolicyClick }) => (
  <section className="bg-[#000D52] text-white py-9 px-6">
    <div className="max-w-[960px] mx-auto text-center">
      <h1 className="text-[30px] md:text-[34px] font-medium tracking-tight">{title}</h1>
      <div className="text-[14px] text-white/95 mt-2.5 flex items-center justify-center flex-wrap gap-x-2">
        <button
          type="button"
          onClick={onPolicyClick}
          className="underline underline-offset-4 hover:text-slate-200 cursor-pointer tabular-nums"
        >
          Policy #: {policyNumber}
        </button>
        <span aria-hidden="true">|</span>
        <span>Insured: {insuredName}</span>
      </div>
    </div>
  </section>
);

export const OverviewView: React.FC<SharedPortalPageProps> = ({
  state,
  onNavigate,
  onEditCustomer,
}) => {
  const { customer, currentFrequency, currentMethodType } = state;
  const activeCard = state.savedCards.find((c) => c.id === state.selectedCardId);
  const activeBank = state.savedBankAccounts.find((b) => b.id === state.selectedBankId);
  const currentAmount = customer.frequencyAmounts[currentFrequency];

  return (
    <div className="flex-1 flex flex-col">
      <PageHeroBanner
        title="Policy Overview"
        policyNumber={customer.policyNumber}
        insuredName={customer.insuredName}
        onPolicyClick={() => onNavigate('policy-details')}
      />

      <section className="flex-1 bg-white py-10 px-6">
        <div className="max-w-[960px] mx-auto space-y-8">
          {/* Top 2 Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div className="bg-[#F2F5F9] p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#D8E1EC]">
                  <h2 className="text-[18px] font-semibold text-[#001259]">
                    Coverage Summary
                  </h2>
                  <span className="text-[12px] font-semibold text-[#1E8E5A]">Active Policy</span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-y-4 gap-x-4 text-[13.5px]">
                  <div>
                    <div className="text-[#556070] text-[12px]">Plan</div>
                    <div className="font-semibold text-[#222A35] mt-0.5">{customer.planName}</div>
                  </div>
                  <div>
                    <div className="text-[#556070] text-[12px]">Coverage Face Amount</div>
                    <div className="font-bold text-[#001259] mt-0.5 tabular-nums">
                      {formatCurrency(customer.coverageAmount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#556070] text-[12px]">Issue Date</div>
                    <div className="font-semibold text-[#222A35] mt-0.5 tabular-nums">
                      {customer.issueDate}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#556070] text-[12px]">Portal Domain</div>
                    <div className="font-semibold text-[#0056B3] mt-0.5 truncate">
                      {customer.portalDomain}
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-5 flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => onNavigate('policy-details')}
                  className="text-[12.5px] font-bold text-[#0056B3] uppercase tracking-wide hover:underline cursor-pointer"
                >
                  VIEW POLICY DETAILS
                </button>
                <button
                  type="button"
                  onClick={onEditCustomer}
                  className="text-[12.5px] font-bold text-[#001259] uppercase tracking-wide hover:underline cursor-pointer"
                >
                  EDIT CUSTOMER INFO
                </button>
              </div>
            </div>

            <div className="bg-[#F2F5F9] p-8 flex flex-col justify-between">
              <div>
                <h2 className="text-[18px] font-semibold text-[#001259] pb-4 border-b border-[#D8E1EC]">
                  Billing &amp; Payment Schedule
                </h2>
                <div className="mt-5 grid grid-cols-2 gap-y-4 gap-x-4 text-[13.5px]">
                  <div>
                    <div className="text-[#556070] text-[12px]">Current Frequency</div>
                    <div className="font-semibold text-[#222A35] mt-0.5">
                      {getFrequencyLabel(currentFrequency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#556070] text-[12px]">Installment Amount</div>
                    <div className="font-bold text-[#001259] mt-0.5 tabular-nums">
                      {formatCurrency(currentAmount)}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-[#556070] text-[12px]">Payment Method</div>
                    <div className="font-semibold text-[#222A35] mt-0.5 tabular-nums">
                      {getMethodDisplayLabel(currentMethodType, activeCard, activeBank)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#556070] text-[12px]">Next Due Date</div>
                    <div className="font-semibold text-[#222A35] mt-0.5 tabular-nums">
                      {customer.nextDueDate}
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('change-frequency')}
                  className="px-6 py-2 rounded-full bg-[#001259] text-white text-[12px] font-bold uppercase tracking-wide hover:bg-[#001E7A] transition-colors cursor-pointer"
                >
                  CHANGE FREQUENCY
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('make-payment')}
                  className="px-6 py-2 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[12px] font-bold uppercase tracking-wide hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  MAKE A PAYMENT
                </button>
              </div>
            </div>
          </div>

          {/* Quick Actions Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('beneficiaries')}
              className="text-left bg-[#F2F5F9] hover:bg-[#E7EEF7] transition-colors p-5 border border-[#D8E1EC] cursor-pointer"
            >
              <div className="text-[14px] font-semibold text-[#001259]">Beneficiaries</div>
              <div className="text-[12.5px] text-[#556070] mt-1">
                Review or update primary and contingent allocations
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('documents')}
              className="text-left bg-[#F2F5F9] hover:bg-[#E7EEF7] transition-colors p-5 border border-[#D8E1EC] cursor-pointer"
            >
              <div className="text-[14px] font-semibold text-[#001259]">Documents &amp; Forms</div>
              <div className="text-[12.5px] text-[#556070] mt-1">
                Access statements, declarations, and billing notices
              </div>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="text-left bg-[#F2F5F9] hover:bg-[#E7EEF7] transition-colors p-5 border border-[#D8E1EC] cursor-pointer"
            >
              <div className="text-[14px] font-semibold text-[#001259]">Customer Support</div>
              <div className="text-[12.5px] text-[#556070] mt-1">
                Send a secure inquiry or request policy service assistance
              </div>
            </button>
          </div>

          {/* Recent Billing & Activity Table */}
          <div>
            <h2 className="text-[18px] font-semibold text-[#001259] mb-4">
              Recent Billing &amp; Schedule Activity
            </h2>
            <div className="border border-[#D8E1EC] overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#F2F5F9] border-b border-[#D8E1EC] text-[#001259]">
                    <th className="py-3 px-4 font-semibold">Date</th>
                    <th className="py-3 px-4 font-semibold">Description</th>
                    <th className="py-3 px-4 font-semibold">Method</th>
                    <th className="py-3 px-4 font-semibold">Reference</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {state.transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 tabular-nums text-[#556070]">{tx.date}</td>
                      <td className="py-3 px-4 font-medium text-[#222A35]">{tx.description}</td>
                      <td className="py-3 px-4 text-[#556070] tabular-nums">{tx.methodLabel}</td>
                      <td className="py-3 px-4 text-[#556070] tabular-nums">{tx.referenceCode}</td>
                      <td className="py-3 px-4 font-semibold text-[#1E8E5A]">{tx.status}</td>
                      <td className="py-3 px-4 font-bold text-[#001259] text-right tabular-nums">
                        {formatCurrency(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

interface MakePaymentViewProps {
  state: PortalState;
  onNavigate: (page: PortalPage) => void;
  onAddCard: (card: SavedCard) => void;
  onDeleteCard: (cardId: string) => void;
  onAddBankAccount: (bank: SavedBankAccount) => void;
  onDeleteBankAccount: (bankId: string) => void;
  onSubmitPayment: (amount: number, methodLabel: string, refCode: string) => void;
}

export const MakePaymentView: React.FC<MakePaymentViewProps> = ({
  state,
  onNavigate,
  onAddCard,
  onDeleteCard,
  onAddBankAccount,
  onDeleteBankAccount,
  onSubmitPayment,
}) => {
  const { customer, currentFrequency } = state;
  const defaultAmount = customer.frequencyAmounts[currentFrequency];
  const [amountInput, setAmountInput] = useState(defaultAmount.toFixed(2));
  const [methodType, setMethodType] = useState<PaymentMethodType>(
    state.currentMethodType === 'direct-billing' ? 'credit-card' : state.currentMethodType
  );
  const [cardId, setCardId] = useState<string | null>(state.selectedCardId);
  const [bankId, setBankId] = useState<string | null>(state.selectedBankId);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receiptRef, setReceiptRef] = useState<string | null>(null);

  const selectedCard = state.savedCards.find((c) => c.id === cardId);
  const selectedBank = state.savedBankAccounts.find((b) => b.id === bankId);

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amountInput);
    if (!Number.isFinite(amt) || amt <= 0) {
      setError('Please enter a valid payment amount.');
      return;
    }
    if (methodType === 'credit-card' && !selectedCard) {
      setError('Please select or add a Credit Card before submitting payment.');
      return;
    }
    if (methodType === 'bank-draft' && !selectedBank) {
      setError('Please select or add a Bank Account before submitting payment.');
      return;
    }
    if (methodType === 'direct-billing') {
      setError('One-time online payments require a Credit Card or Bank Draft account.');
      return;
    }
    setError(null);
    const refCode = generateReferenceCode('PAY');
    onSubmitPayment(amt, getMethodDisplayLabel(methodType, selectedCard, selectedBank), refCode);
    setReceiptRef(refCode);
  };

  return (
    <div className="flex-1 flex flex-col relative min-h-[640px]">
      <PageHeroBanner
        title="Make a Payment"
        policyNumber={customer.policyNumber || 'Not Set'}
        insuredName={customer.insuredName || 'Not Set'}
        onPolicyClick={() => onNavigate('policy-details')}
      />

      <section className="flex-1 bg-white py-10 px-6">
        <div className="max-w-[760px] mx-auto">
          {receiptRef ? (
            <div className="bg-[#F2F5F9] p-8 space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-[#D8E1EC]">
                <div className="w-8 h-8 rounded-full bg-[#1E8E5A] text-white flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-[20px] font-semibold text-[#001259]">
                    Payment Submitted
                  </h2>
                  <p className="text-[13px] text-[#556070] tabular-nums">
                    Reference: {receiptRef} · {customer.portalDomain}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-[14px]">
                <div>
                  <div className="text-[12px] text-[#556070]">Amount Paid</div>
                  <div className="font-bold text-[#001259] tabular-nums">
                    {formatCurrency(parseFloat(amountInput))}
                  </div>
                </div>
                <div>
                  <div className="text-[12px] text-[#556070]">Payment Method</div>
                  <div className="font-semibold text-[#222A35] tabular-nums">
                    {getMethodDisplayLabel(methodType, selectedCard, selectedBank)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('overview')}
                  className="px-7 py-2.5 rounded-full bg-[#001259] text-white text-[12.5px] font-bold uppercase tracking-wide hover:bg-[#001E7A] cursor-pointer"
                >
                  RETURN TO OVERVIEW
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handlePay} className="bg-[#F2F5F9] p-8 space-y-6">
              <h2 className="text-[18px] font-semibold text-[#001259] pb-4 border-b border-[#D8E1EC]">
                One-Time Premium Payment
              </h2>

              {error && (
                <div className="border border-[#C62828]/30 bg-red-50 text-[#C62828] px-4 py-3 text-[13px]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-[13px] font-semibold text-[#001259] mb-1.5">
                    Payment Amount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="w-full bg-white border border-[#C6D2E1] px-3 py-2.5 text-[15px] font-semibold tabular-nums text-[#222A35] focus:outline-none focus:border-[#001259]"
                  />
                  <div className="text-[12px] text-[#556070] mt-1 tabular-nums">
                    Scheduled {getFrequencyLabel(currentFrequency)} premium: {formatCurrency(defaultAmount)}
                  </div>
                </div>

                <div>
                  <div className="text-[13px] font-semibold text-[#001259] mb-1.5">
                    Selected Payment Account
                  </div>
                  <div className="bg-white border border-[#D8E1EC] px-3 py-2.5 text-[13.5px] text-[#222A35] tabular-nums">
                    {methodType === 'credit-card' && !selectedCard
                      ? 'No Credit Card Selected'
                      : methodType === 'bank-draft' && !selectedBank
                      ? 'No Bank Account Selected'
                      : getMethodDisplayLabel(methodType, selectedCard, selectedBank)}
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="mt-2 text-[12px] font-bold text-[#0056B3] uppercase tracking-wide hover:underline cursor-pointer"
                  >
                    SELECT OR ADD PAYMENT METHOD
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-center gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate('overview')}
                  className="min-w-[118px] px-7 py-2.5 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[13px] font-bold uppercase tracking-wide hover:bg-slate-50 cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="min-w-[160px] px-8 py-2.5 rounded-full bg-[#001259] text-white text-[13px] font-bold uppercase tracking-wide hover:bg-[#001E7A] cursor-pointer"
                >
                  SUBMIT PAYMENT
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {drawerOpen && (
        <PaymentDrawers
          isOpen={drawerOpen}
          defaultCardholderName={customer.insuredName}
          initialMethodType={methodType}
          initialCardId={cardId}
          initialBankId={bankId}
          savedCards={state.savedCards}
          savedBankAccounts={state.savedBankAccounts}
          onClose={() => setDrawerOpen(false)}
          onAddCard={onAddCard}
          onDeleteCard={onDeleteCard}
          onAddBankAccount={onAddBankAccount}
          onDeleteBankAccount={onDeleteBankAccount}
          onConfirmSelection={(m, cId, bId) => {
            setMethodType(m);
            setCardId(cId);
            setBankId(bId);
            setError(null);
            setDrawerOpen(false);
          }}
        />
      )}
    </div>
  );
};

interface BeneficiariesViewProps {
  state: PortalState;
  onNavigate: (page: PortalPage) => void;
  onSaveBeneficiaries: (list: Beneficiary[]) => void;
}

export const BeneficiariesView: React.FC<BeneficiariesViewProps> = ({
  state,
  onNavigate,
  onSaveBeneficiaries,
}) => {
  const { customer } = state;
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [tier, setTier] = useState<'Primary' | 'Contingent'>('Primary');
  const [sharePercent, setSharePercent] = useState('100');
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const pct = parseFloat(sharePercent);
    if (!name.trim() || !relationship.trim()) {
      setError('Please provide beneficiary name and relationship.');
      return;
    }
    if (!Number.isFinite(pct) || pct <= 0 || pct > 100) {
      setError('Share percentage must be between 1% and 100%.');
      return;
    }
    setError(null);
    const cleanedExisting = state.beneficiaries.filter(
      (b) => b.relationship !== 'Unassigned'
    );
    const updated: Beneficiary[] = [
      ...cleanedExisting,
      {
        id: `ben-${Date.now()}`,
        name: name.trim().toUpperCase(),
        relationship: relationship.trim(),
        tier,
        sharePercent: pct,
      },
    ];
    onSaveBeneficiaries(updated);
    setName('');
    setRelationship('');
  };

  const handleRemove = (id: string) => {
    onSaveBeneficiaries(state.beneficiaries.filter((b) => b.id !== id));
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageHeroBanner
        title="Beneficiaries"
        policyNumber={customer.policyNumber}
        insuredName={customer.insuredName}
        onPolicyClick={() => onNavigate('policy-details')}
      />
      <section className="flex-1 bg-white py-10 px-6">
        <div className="max-w-[920px] mx-auto space-y-8">
          <div className="border border-[#D8E1EC]">
            <table className="w-full text-left border-collapse text-[13.5px]">
              <thead>
                <tr className="bg-[#F2F5F9] border-b border-[#D8E1EC] text-[#001259]">
                  <th className="py-3.5 px-4 font-semibold">Beneficiary Name</th>
                  <th className="py-3.5 px-4 font-semibold">Relationship</th>
                  <th className="py-3.5 px-4 font-semibold">Designation</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Share %</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {state.beneficiaries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#556070]">
                      No beneficiaries assigned yet. Add a primary beneficiary below.
                    </td>
                  </tr>
                ) : (
                  state.beneficiaries.map((b) => (
                    <tr key={b.id}>
                      <td className="py-3.5 px-4 font-semibold text-[#222A35]">{b.name}</td>
                      <td className="py-3.5 px-4 text-[#556070]">{b.relationship}</td>
                      <td className="py-3.5 px-4 text-[#222A35]">{b.tier}</td>
                      <td className="py-3.5 px-4 text-right font-bold text-[#001259] tabular-nums">
                        {b.sharePercent}%
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemove(b.id)}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#C62828] hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <form onSubmit={handleAdd} className="bg-[#F2F5F9] p-8 space-y-4">
            <h2 className="text-[18px] font-semibold text-[#001259] pb-3 border-b border-[#D8E1EC]">
              Add Beneficiary Designation
            </h2>
            {error && <p className="text-[13px] text-[#C62828]">{error}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#222A35] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Legal Name"
                  className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#222A35] mb-1">
                  Relationship
                </label>
                <input
                  type="text"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="e.g., Spouse, Child"
                  className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#222A35] mb-1">
                  Tier
                </label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as 'Primary' | 'Contingent')}
                  className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px]"
                >
                  <option value="Primary">Primary</option>
                  <option value="Contingent">Contingent</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#222A35] mb-1">
                  Share (%)
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={sharePercent}
                  onChange={(e) => setSharePercent(e.target.value)}
                  className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px] tabular-nums"
                />
              </div>
            </div>
            <div className="pt-2">
              <button
                type="submit"
                className="px-7 py-2.5 rounded-full bg-[#001259] text-white text-[12.5px] font-bold uppercase tracking-wide hover:bg-[#001E7A] cursor-pointer"
              >
                ADD BENEFICIARY
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};

export const PolicyDetailsView: React.FC<SharedPortalPageProps> = ({
  state,
  onNavigate,
  onEditCustomer,
}) => {
  const { customer } = state;
  return (
    <div className="flex-1 flex flex-col">
      <PageHeroBanner
        title="Policy Details"
        policyNumber={customer.policyNumber}
        insuredName={customer.insuredName}
        onPolicyClick={() => onNavigate('policy-details')}
      />
      <section className="flex-1 bg-white py-10 px-6">
        <div className="max-w-[920px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#F2F5F9] p-8 space-y-4">
            <h2 className="text-[18px] font-semibold text-[#001259] pb-3 border-b border-[#D8E1EC]">
              Contract Specifications
            </h2>
            <dl className="space-y-3 text-[13.5px]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#556070]">Insured Name</dt>
                <dd className="font-semibold text-[#222A35]">{customer.insuredName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#556070]">Policy Number</dt>
                <dd className="font-semibold text-[#222A35] tabular-nums">
                  {customer.policyNumber}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#556070]">Plan Name</dt>
                <dd className="font-semibold text-[#222A35]">{customer.planName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#556070]">Death Benefit / Coverage</dt>
                <dd className="font-bold text-[#001259] tabular-nums">
                  {formatCurrency(customer.coverageAmount)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#556070]">Issue Date</dt>
                <dd className="font-semibold text-[#222A35] tabular-nums">{customer.issueDate}</dd>
              </div>
            </dl>
          </div>

          <div className="bg-[#F2F5F9] p-8 space-y-4">
            <h2 className="text-[18px] font-semibold text-[#001259] pb-3 border-b border-[#D8E1EC]">
              Policyholder Contact &amp; Portal Domain
            </h2>
            <dl className="space-y-3 text-[13.5px]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#556070]">Email</dt>
                <dd className="font-semibold text-[#222A35]">{customer.email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#556070]">Phone</dt>
                <dd className="font-semibold text-[#222A35] tabular-nums">{customer.phone}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#556070]">Mailing Address</dt>
                <dd className="font-semibold text-[#222A35] text-right">{customer.address}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#556070]">Active Domain</dt>
                <dd className="font-semibold text-[#0056B3]">{customer.portalDomain}</dd>
              </div>
            </dl>
            <div className="pt-3">
              <button
                type="button"
                onClick={onEditCustomer}
                className="px-6 py-2 rounded-full bg-[#001259] text-white text-[12px] font-bold uppercase tracking-wide hover:bg-[#001E7A] cursor-pointer"
              >
                UPDATE CUSTOMER OR DOMAIN
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export const DocumentsFormsView: React.FC<{
  state: PortalState;
  onNavigate: (page: PortalPage) => void;
}> = ({ state, onNavigate }) => {
  const { customer } = state;
  const [filter, setFilter] = useState<string>('All');
  const [previewDoc, setPreviewDoc] = useState<PolicyDocument | null>(null);

  const categories = ['All', 'Policy Contract', 'Billing Statements', 'Tax & Notices', 'Forms'];
  const visibleDocs =
    filter === 'All'
      ? state.documents
      : state.documents.filter((d) => d.category === filter);

  return (
    <div className="flex-1 flex flex-col">
      <PageHeroBanner
        title="Documents & Forms"
        policyNumber={customer.policyNumber}
        insuredName={customer.insuredName}
        onPolicyClick={() => onNavigate('policy-details')}
      />
      <section className="flex-1 bg-white py-10 px-6">
        <div className="max-w-[920px] mx-auto space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 text-[13px] font-semibold cursor-pointer transition-colors ${
                  filter === cat
                    ? 'bg-[#001259] text-white'
                    : 'bg-[#F2F5F9] text-[#001259] hover:bg-[#E2E8F0]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="border border-[#D8E1EC] divide-y divide-slate-200">
            {visibleDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F2F5F9]/50"
              >
                <div className="flex items-start gap-3.5">
                  <FileText className="w-5 h-5 text-[#001259] mt-0.5 shrink-0" />
                  <div>
                    <div className="font-semibold text-[14.5px] text-[#001259]">
                      {doc.title}
                    </div>
                    <div className="text-[12px] text-[#556070] mt-1 tabular-nums">
                      {doc.category} · {doc.date} · {doc.fileSize}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(doc)}
                  className="px-5 py-2 rounded-full border border-[#7A94C2] text-[#001259] text-[12px] font-bold uppercase tracking-wide hover:bg-[#F2F5F9] cursor-pointer shrink-0"
                >
                  VIEW DOCUMENT
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {previewDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white max-w-[600px] w-full shadow-2xl border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-[17px] font-semibold text-[#001259]">{previewDoc.title}</h3>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1 text-slate-500 hover:text-[#001259] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-[13.5px] text-[#222A35]">
              <div className="bg-[#F2F5F9] p-4 space-y-1.5 text-[12.5px]">
                <div>
                  <strong>Portal Domain:</strong> {customer.portalDomain}
                </div>
                <div>
                  <strong>Policy #:</strong> {customer.policyNumber} |{' '}
                  <strong>Insured:</strong> {customer.insuredName}
                </div>
                <div>
                  <strong>Generated Date:</strong> {previewDoc.date}
                </div>
              </div>
              <p className="leading-relaxed">{previewDoc.summary}</p>
            </div>
            <div className="px-6 py-4 bg-[#F2F5F9] flex justify-end gap-3 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[12px] font-bold uppercase cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                PRINT
              </button>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-6 py-2 rounded-full bg-[#001259] text-white text-[12px] font-bold uppercase cursor-pointer"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const LearnView: React.FC<{
  state: PortalState;
  onNavigate: (page: PortalPage) => void;
}> = ({ state, onNavigate }) => {
  const { customer } = state;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How does changing payment frequency affect my total annual cost?',
      a: 'Annual billing has no modal installment factor, whereas Semi-annual, Quarterly, and Monthly schedules split your premium into smaller installments across the year.',
    },
    {
      q: 'What is the difference between Direct Billing and Bank Draft / Credit Card?',
      a: 'Direct Billing sends billing statements to your address or email for manual payment, while Bank Draft (ACH) and Credit Card automatically process installments on your selected draft day.',
    },
    {
      q: 'Can I update my payment method at any time?',
      a: 'Yes. Open Manage → Change Payment Frequency and click Add/Update Payment Details to switch between Bank Draft, Credit Card, or Direct Billing.',
    },
  ];

  return (
    <div className="flex-1 flex flex-col">
      <PageHeroBanner
        title="Policyholder Learning Center"
        policyNumber={customer.policyNumber}
        insuredName={customer.insuredName}
        onPolicyClick={() => onNavigate('policy-details')}
      />
      <section className="flex-1 bg-white py-10 px-6">
        <div className="max-w-[920px] mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#F2F5F9] p-8">
              <h2 className="text-[18px] font-semibold text-[#001259] pb-3 border-b border-[#D8E1EC]">
                Your Frequency Comparison
              </h2>
              <div className="mt-4 space-y-3 text-[13.5px]">
                <div className="flex justify-between tabular-nums">
                  <span>Annual (1x/year)</span>
                  <strong className="text-[#001259]">
                    {formatCurrency(customer.frequencyAmounts.annual)}
                  </strong>
                </div>
                <div className="flex justify-between tabular-nums">
                  <span>Semi-annual (2x/year)</span>
                  <strong className="text-[#001259]">
                    {formatCurrency(customer.frequencyAmounts['semi-annual'])}
                  </strong>
                </div>
                <div className="flex justify-between tabular-nums">
                  <span>Quarterly (4x/year)</span>
                  <strong className="text-[#001259]">
                    {formatCurrency(customer.frequencyAmounts.quarterly)}
                  </strong>
                </div>
                <div className="flex justify-between tabular-nums">
                  <span>Monthly (12x/year)</span>
                  <strong className="text-[#001259]">
                    {formatCurrency(customer.frequencyAmounts.monthly)}
                  </strong>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('change-frequency')}
                className="mt-6 px-6 py-2 rounded-full bg-[#001259] text-white text-[12px] font-bold uppercase tracking-wide hover:bg-[#001E7A] cursor-pointer"
              >
                CHANGE FREQUENCY
              </button>
            </div>

            <div className="bg-[#F2F5F9] p-8">
              <h2 className="text-[18px] font-semibold text-[#001259] pb-3 border-b border-[#D8E1EC]">
                Frequently Asked Questions
              </h2>
              <div className="mt-3 divide-y divide-[#D8E1EC]">
                {faqs.map((item, idx) => (
                  <div key={item.q} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                      className="w-full flex items-center justify-between gap-3 text-left font-semibold text-[13.5px] text-[#001259] cursor-pointer"
                    >
                      <span>{item.q}</span>
                      {openFaq === idx ? (
                        <ChevronUp className="w-4 h-4 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 shrink-0" />
                      )}
                    </button>
                    {openFaq === idx && (
                      <p className="text-[13px] text-[#556070] mt-2 leading-relaxed">{item.a}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export const ContactUsView: React.FC<{
  state: PortalState;
  onNavigate: (page: PortalPage) => void;
  onSubmitTicket: (subject: string, category: string, message: string) => void;
}> = ({ state, onNavigate, onSubmitTicket }) => {
  const { customer } = state;
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Billing & Payment Frequency');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    onSubmitTicket(subject.trim(), category, message.trim());
    setSubmitted(true);
    setSubject('');
    setMessage('');
  };

  return (
    <div className="flex-1 flex flex-col">
      <PageHeroBanner
        title="Contact Us"
        policyNumber={customer.policyNumber}
        insuredName={customer.insuredName}
        onPolicyClick={() => onNavigate('policy-details')}
      />
      <section className="flex-1 bg-white py-10 px-6">
        <div className="max-w-[920px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#F2F5F9] p-8 space-y-4">
            <h2 className="text-[18px] font-semibold text-[#001259] pb-3 border-b border-[#D8E1EC]">
              Policyholder Service Center
            </h2>
            <div className="space-y-3 text-[13.5px] text-[#222A35]">
              <div>
                <div className="text-[#556070] text-[12px]">Portal Web Address</div>
                <div className="font-semibold text-[#0056B3]">{customer.portalDomain}</div>
              </div>
              <div>
                <div className="text-[#556070] text-[12px]">Service Support Email</div>
                <div className="font-semibold">support@{customer.portalDomain}</div>
              </div>
              <div>
                <div className="text-[#556070] text-[12px]">Hours of Operation</div>
                <div className="font-semibold">Monday – Friday, 8:00 AM – 7:00 PM CT</div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="bg-[#F2F5F9] p-8 space-y-4">
            <h2 className="text-[18px] font-semibold text-[#001259] pb-3 border-b border-[#D8E1EC]">
              Send a Secure Message
            </h2>
            {submitted && (
              <div className="bg-white border border-[#1E8E5A]/40 text-[#1E8E5A] p-3 text-[13px] font-medium">
                Your inquiry for Policy #{customer.policyNumber} has been logged via {customer.portalDomain}.
              </div>
            )}
            <div>
              <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                Topic
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px]"
              >
                <option>Billing &amp; Payment Frequency</option>
                <option>Beneficiary Update</option>
                <option>Policy Contract &amp; Documents</option>
                <option>General Servicing</option>
              </select>
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary"
                className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12.5px] font-semibold text-[#222A35] mb-1">
                Message
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help with your policy?"
                className="w-full bg-white border border-[#C6D2E1] px-3 py-2 text-[13.5px]"
              />
            </div>
            <button
              type="submit"
              className="px-7 py-2.5 rounded-full bg-[#001259] text-white text-[12.5px] font-bold uppercase tracking-wide hover:bg-[#001E7A] cursor-pointer"
            >
              SEND MESSAGE
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
