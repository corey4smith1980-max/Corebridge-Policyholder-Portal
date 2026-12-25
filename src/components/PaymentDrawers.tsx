import React, { useState } from 'react';
import { X } from 'lucide-react';
import { CardNetworkLogos, EmvChipIcon } from './BrandLogo';
import {
  PaymentMethodType,
  SavedBankAccount,
  SavedCard,
} from '../types/portal';
import {
  detectCardBrand,
  formatCardNumberDisplay,
  formatMaskedCard,
  normalizeExpiryToFullYear,
} from '../utils/portalStorage';

interface PaymentDrawersProps {
  isOpen: boolean;
  defaultCardholderName: string;
  initialMethodType: PaymentMethodType;
  initialCardId: string | null;
  initialBankId: string | null;
  savedCards: SavedCard[];
  savedBankAccounts: SavedBankAccount[];
  onClose: () => void;
  onAddCard: (card: SavedCard) => void;
  onDeleteCard: (cardId: string) => void;
  onAddBankAccount: (bank: SavedBankAccount) => void;
  onDeleteBankAccount: (bankId: string) => void;
  onConfirmSelection: (
    methodType: PaymentMethodType,
    cardId: string | null,
    bankId: string | null
  ) => void;
}

export const PaymentDrawers: React.FC<PaymentDrawersProps> = ({
  isOpen,
  defaultCardholderName,
  initialMethodType,
  initialCardId,
  initialBankId,
  savedCards,
  savedBankAccounts,
  onClose,
  onAddCard,
  onDeleteCard,
  onAddBankAccount,
  onDeleteBankAccount,
  onConfirmSelection,
}) => {
  const [drawerScreen, setDrawerScreen] = useState<'method-list' | 'add-card' | 'add-bank'>(
    'method-list'
  );
  const [billMethod, setBillMethod] = useState<PaymentMethodType>(initialMethodType);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(initialCardId);
  const [selectedBankId, setSelectedBankId] = useState<string | null>(initialBankId);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Add Credit Card state
  const [cardNumberRaw, setCardNumberRaw] = useState('');
  const [expiryInput, setExpiryInput] = useState('');
  const [cardholderName, setCardholderName] = useState(defaultCardholderName);
  const [zipCode, setZipCode] = useState('');
  const [cardFormError, setCardFormError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>('cardholder');

  // Add Bank Account state
  const [bankName, setBankName] = useState('');
  const [accountType, setAccountType] = useState<'Checking' | 'Savings'>('Checking');
  const [routingNumber, setRoutingNumber] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolderName, setAccountHolderName] = useState(defaultCardholderName);
  const [bankFormError, setBankFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleContinueMethodList = () => {
    if (billMethod === 'credit-card') {
      if (!selectedCardId || !savedCards.some((c) => c.id === selectedCardId)) {
        setValidationError('Select any Credit Card/Add any Credit Card');
        return;
      }
      setValidationError(null);
      onConfirmSelection('credit-card', selectedCardId, null);
      return;
    }

    if (billMethod === 'bank-draft') {
      if (!selectedBankId || !savedBankAccounts.some((b) => b.id === selectedBankId)) {
        setValidationError('Select any Bank Account/Add any Bank Account');
        return;
      }
      setValidationError(null);
      onConfirmSelection('bank-draft', null, selectedBankId);
      return;
    }

    setValidationError(null);
    onConfirmSelection('direct-billing', null, null);
  };

  const resetCardForm = () => {
    setCardNumberRaw('');
    setExpiryInput('');
    setCardholderName(defaultCardholderName);
    setZipCode('');
    setCardFormError(null);
    setFocusedField('cardholder');
  };

  const handleOpenAddCard = () => {
    resetCardForm();
    setValidationError(null);
    setDrawerScreen('add-card');
  };

  const handleOpenAddBank = () => {
    setBankName('');
    setAccountType('Checking');
    setRoutingNumber('');
    setAccountNumber('');
    setAccountHolderName(defaultCardholderName);
    setBankFormError(null);
    setValidationError(null);
    setDrawerScreen('add-bank');
  };

  const handleSaveCard = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = cardNumberRaw.replace(/\D/g, '');
    const expDigits = expiryInput.replace(/\D/g, '');
    const cleanName = cardholderName.trim();
    const cleanZip = zipCode.replace(/\D/g, '');

    if (digits.length < 15) {
      setCardFormError('Please enter a valid 15 or 16-digit card number.');
      return;
    }
    if (expDigits.length !== 4) {
      setCardFormError('Please enter a valid expiration date in MM/YY format.');
      return;
    }
    const month = parseInt(expDigits.slice(0, 2), 10);
    if (month < 1 || month > 12) {
      setCardFormError('Expiration month must be between 01 and 12.');
      return;
    }
    if (!cleanName) {
      setCardFormError('Please enter the cardholder name.');
      return;
    }
    if (cleanZip.length < 5) {
      setCardFormError('Please enter a valid 5-digit billing ZIP code.');
      return;
    }

    const last4 = digits.slice(-4);
    const newCard: SavedCard = {
      id: `card-${Date.now()}`,
      last4,
      maskedNumber: formatMaskedCard(last4),
      expiry: normalizeExpiryToFullYear(expDigits),
      cardholderName: cleanName.toUpperCase(),
      brand: detectCardBrand(digits),
      zip: cleanZip.slice(0, 5),
    };

    onAddCard(newCard);
    setBillMethod('credit-card');
    setSelectedCardId(newCard.id);
    setValidationError(null);
    setDrawerScreen('method-list');
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanRouting = routingNumber.replace(/\D/g, '');
    const cleanAccount = accountNumber.replace(/\D/g, '');
    if (!bankName.trim()) {
      setBankFormError('Please enter the financial institution name.');
      return;
    }
    if (cleanRouting.length !== 9) {
      setBankFormError('Routing number must be 9 digits.');
      return;
    }
    if (cleanAccount.length < 4) {
      setBankFormError('Please enter a valid bank account number.');
      return;
    }
    if (!accountHolderName.trim()) {
      setBankFormError('Please enter the account holder name.');
      return;
    }

    const newBank: SavedBankAccount = {
      id: `bank-${Date.now()}`,
      bankName: bankName.trim(),
      accountType,
      routingLast4: cleanRouting.slice(-4),
      accountLast4: cleanAccount.slice(-4),
      accountHolderName: accountHolderName.trim().toUpperCase(),
    };

    onAddBankAccount(newBank);
    setBillMethod('bank-draft');
    setSelectedBankId(newBank.id);
    setValidationError(null);
    setDrawerScreen('method-list');
  };

  const cleanCardDigits = cardNumberRaw.replace(/\D/g, '');
  const activeBrand = cleanCardDigits.length >= 2 ? detectCardBrand(cleanCardDigits) : null;
  const previewCardDigits =
    cleanCardDigits.length > 0
      ? cleanCardDigits.length <= 4
        ? `************${cleanCardDigits.padStart(4, '*')}`
        : `${'*'.repeat(Math.max(0, cleanCardDigits.length - 4))}${cleanCardDigits.slice(-4)}`
      : '************1234';

  const formattedExpiryPreview = (() => {
    const exp = expiryInput.replace(/\D/g, '');
    if (!exp) return 'MM / YY';
    if (exp.length <= 2) return `${exp} / YY`;
    return `${exp.slice(0, 2)} / ${exp.slice(2, 4)}`;
  })();

  return (
    <div
      className="absolute inset-0 z-20 bg-black/50 flex justify-end"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[610px] bg-white h-full shadow-2xl flex flex-col animate-drawer-right overflow-y-auto">
        {drawerScreen === 'method-list' && (
          <div className="flex-1 flex flex-col px-8 py-7">
            {/* Header */}
            <div className="flex items-center justify-between pb-5 border-b border-slate-200">
              <h2 className="text-[24px] font-semibold text-[#001259] tracking-tight">
                Add/Update Payment Details
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-[#7D8C3F] hover:text-[#001259] transition-colors cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-6 h-6 stroke-[1.6]" />
              </button>
            </div>

            {/* Body */}
            <div className="pt-6 flex-1">
              <div className="text-[13.5px] font-semibold text-[#001259] mb-4">
                * Bill Method
              </div>

              <div className="space-y-4 pl-5">
                {/* Bank Draft */}
                <div>
                  <label className="inline-flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="billMethod"
                      className="cb-radio"
                      checked={billMethod === 'bank-draft'}
                      onChange={() => {
                        setBillMethod('bank-draft');
                        setValidationError(null);
                      }}
                    />
                    <span className="text-[14px] text-[#374151]">Bank Draft</span>
                  </label>

                  {billMethod === 'bank-draft' && (
                    <div className="pl-7 pt-3 pb-2 space-y-3">
                      {savedBankAccounts.map((bank) => (
                        <div
                          key={bank.id}
                          className="flex items-center justify-between gap-4 py-1"
                        >
                          <label className="inline-flex items-center gap-3 cursor-pointer min-w-0">
                            <input
                              type="radio"
                              name="selectedBank"
                              className="cb-radio"
                              checked={selectedBankId === bank.id}
                              onChange={() => {
                                setSelectedBankId(bank.id);
                                setValidationError(null);
                              }}
                            />
                            <span className="text-[13px] text-[#374151] tabular-nums truncate">
                              {bank.bankName} — {bank.accountType} ••••{bank.accountLast4} | Routing: ••••{bank.routingLast4}
                            </span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteBankAccount(bank.id);
                              if (selectedBankId === bank.id) setSelectedBankId(null);
                            }}
                            className="px-6 py-1.5 rounded-full bg-[#001259] text-white text-[11px] font-bold uppercase tracking-wide hover:bg-[#001E7A] transition-colors cursor-pointer shrink-0"
                          >
                            DELETE
                          </button>
                        </div>
                      ))}

                      <div>
                        <button
                          type="button"
                          onClick={handleOpenAddBank}
                          className="text-[12.5px] font-bold text-[#0056B3] uppercase tracking-wide hover:underline cursor-pointer"
                        >
                          ADD NEW BANK ACCOUNT
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Credit Card */}
                <div>
                  <label className="inline-flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="billMethod"
                      className="cb-radio"
                      checked={billMethod === 'credit-card'}
                      onChange={() => {
                        setBillMethod('credit-card');
                        setValidationError(null);
                      }}
                    />
                    <span className="text-[14px] text-[#374151]">Credit Card</span>
                  </label>

                  {billMethod === 'credit-card' && (
                    <div className="pl-7 pt-3 pb-2 space-y-3">
                      {savedCards.map((card) => (
                        <div
                          key={card.id}
                          className="flex items-center justify-between gap-4 py-0.5"
                        >
                          <label className="inline-flex items-center gap-3 cursor-pointer min-w-0">
                            <input
                              type="radio"
                              name="selectedCreditCard"
                              className="cb-radio"
                              checked={selectedCardId === card.id}
                              onChange={() => {
                                setSelectedCardId(card.id);
                                setValidationError(null);
                              }}
                            />
                            <span className="text-[13px] text-[#374151] tabular-nums truncate">
                              {card.maskedNumber} | Expire : {card.expiry}
                            </span>
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCard(card.id);
                              if (selectedCardId === card.id) setSelectedCardId(null);
                            }}
                            className="px-6 py-1.5 rounded-full bg-[#001259] text-white text-[11px] font-bold uppercase tracking-wide hover:bg-[#001E7A] transition-colors cursor-pointer shrink-0"
                          >
                            DELETE
                          </button>
                        </div>
                      ))}

                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={handleOpenAddCard}
                          className="text-[12.5px] font-bold text-[#0056B3] uppercase tracking-wide hover:underline cursor-pointer"
                        >
                          ADD NEW CREDIT CARD
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Direct Billing */}
                <div>
                  <label className="inline-flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="billMethod"
                      className="cb-radio"
                      checked={billMethod === 'direct-billing'}
                      onChange={() => {
                        setBillMethod('direct-billing');
                        setValidationError(null);
                      }}
                    />
                    <span className="text-[14px] text-[#374151]">Direct Billing</span>
                  </label>
                </div>
              </div>

              {/* Validation Error Message matching Screenshot 3 */}
              {validationError && (
                <div className="text-center text-[#C62828] text-[14px] mt-6">
                  {validationError}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-center gap-4 mt-8">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-w-[126px] px-7 py-2.5 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[13px] font-bold uppercase tracking-wide hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="button"
                  onClick={handleContinueMethodList}
                  className="min-w-[138px] px-8 py-2.5 rounded-full bg-[#001259] text-white text-[13px] font-bold uppercase tracking-wide hover:bg-[#001E7A] transition-colors cursor-pointer"
                >
                  CONTINUE
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Drawer Screen 2: Payment Account (Add Credit Card) matching Screenshot 4 */}
        {drawerScreen === 'add-card' && (
          <form onSubmit={handleSaveCard} className="flex-1 flex flex-col px-8 py-7">
            <div className="flex items-center justify-between pb-5 border-b border-slate-200">
              <h2 className="text-[24px] font-semibold text-[#001259] tracking-tight">
                Payment Account
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-[#7D8C3F] hover:text-[#001259] transition-colors cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-6 h-6 stroke-[1.6]" />
              </button>
            </div>

            <div className="pt-8 flex-1 flex flex-col items-center">
              {/* Interactive Credit Card Preview matching Screenshot 4 */}
              <div className="w-full max-w-[300px] h-[180px] rounded-[12px] bg-white border border-slate-200/90 shadow-[0_6px_22px_rgba(15,23,42,0.09)] p-5 flex flex-col justify-between">
                <div>
                  <EmvChipIcon />
                </div>

                <div className="space-y-1">
                  <div
                    className={`text-[19px] tabular-nums tracking-[0.06em] ${
                      cleanCardDigits.length > 0 ? 'text-[#222A35]' : 'text-[#6B7280]'
                    }`}
                  >
                    {previewCardDigits}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-[#6B7280] pt-0.5">
                    <span className="text-[7px] leading-[1.05] uppercase text-right font-semibold">
                      VALID
                      <br />
                      THRU
                    </span>
                    <span className="text-[13px] tabular-nums tracking-wider">
                      {formattedExpiryPreview}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-[#374151] truncate">
                    {cardholderName.trim() || 'CARDHOLDER NAME'}
                  </span>
                  <CardNetworkLogos activeBrand={activeBrand} />
                </div>
              </div>

              {/* Material-style Underline Inputs matching Screenshot 4 */}
              <div className="w-full max-w-[300px] mt-9 space-y-6">
                <div>
                  <label className="block text-[11px] text-[#556070] mb-1">
                    {cardNumberRaw ? 'Card Number' : ''}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Card Number"
                    value={formatCardNumberDisplay(cardNumberRaw)}
                    onFocus={() => setFocusedField('number')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setCardNumberRaw(e.target.value.replace(/\D/g, '').slice(0, 16));
                      setCardFormError(null);
                    }}
                    className={`w-full py-1.5 text-[14px] tabular-nums text-[#222A35] placeholder:text-[#6B7280] bg-transparent border-b focus:outline-none transition-colors ${
                      focusedField === 'number'
                        ? 'border-[#1E8E5A] border-b-2'
                        : 'border-slate-300'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#556070] mb-1">
                    {expiryInput ? 'Expiration' : ''}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Expiration"
                    value={expiryInput}
                    onFocus={() => setFocusedField('expiry')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      const d = e.target.value.replace(/\D/g, '').slice(0, 4);
                      const formatted = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
                      setExpiryInput(formatted);
                      setCardFormError(null);
                    }}
                    className={`w-[110px] py-1.5 text-[14px] tabular-nums text-[#222A35] placeholder:text-[#6B7280] bg-transparent border-b focus:outline-none transition-colors ${
                      focusedField === 'expiry'
                        ? 'border-[#1E8E5A] border-b-2'
                        : 'border-slate-300'
                    }`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-[11px] mb-1 transition-colors ${
                      focusedField === 'cardholder' || cardholderName
                        ? 'text-[#1E8E5A]'
                        : 'text-[#556070]'
                    }`}
                  >
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    placeholder="Cardholder Name"
                    value={cardholderName}
                    onFocus={() => setFocusedField('cardholder')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setCardholderName(e.target.value.toUpperCase());
                      setCardFormError(null);
                    }}
                    className={`w-full py-1.5 text-[14px] text-[#222A35] placeholder:text-[#6B7280] bg-transparent border-b focus:outline-none transition-colors ${
                      focusedField === 'cardholder'
                        ? 'border-[#1E8E5A] border-b-2'
                        : 'border-[#1E8E5A]/70'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#556070] mb-1">
                    {zipCode ? 'ZIP' : ''}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="ZIP"
                    value={zipCode}
                    onFocus={() => setFocusedField('zip')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setZipCode(e.target.value.replace(/\D/g, '').slice(0, 5));
                      setCardFormError(null);
                    }}
                    className={`w-full py-1.5 text-[14px] tabular-nums text-[#222A35] placeholder:text-[#6B7280] bg-transparent border-b focus:outline-none transition-colors ${
                      focusedField === 'zip'
                        ? 'border-[#1E8E5A] border-b-2'
                        : 'border-slate-300'
                    }`}
                  />
                </div>

                {cardFormError && (
                  <p className="text-[12.5px] text-[#C62828] pt-1">{cardFormError}</p>
                )}

                <div className="flex items-center justify-center gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setDrawerScreen('method-list')}
                    className="min-w-[118px] px-6 py-2.5 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[12.5px] font-bold uppercase tracking-wide hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="min-w-[138px] px-7 py-2.5 rounded-full bg-[#001259] text-white text-[12.5px] font-bold uppercase tracking-wide hover:bg-[#001E7A] transition-colors cursor-pointer"
                  >
                    CONTINUE
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Drawer Screen 2b: Add Bank Draft Account */}
        {drawerScreen === 'add-bank' && (
          <form onSubmit={handleSaveBank} className="flex-1 flex flex-col px-8 py-7">
            <div className="flex items-center justify-between pb-5 border-b border-slate-200">
              <h2 className="text-[24px] font-semibold text-[#001259] tracking-tight">
                Add Bank Account
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-[#7D8C3F] hover:text-[#001259] transition-colors cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-6 h-6 stroke-[1.6]" />
              </button>
            </div>

            <div className="pt-8 w-full max-w-[360px] mx-auto space-y-5">
              <div>
                <label className="block text-[12px] font-semibold text-[#001259] mb-1">
                  Financial Institution / Bank Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., First National Bank"
                  value={bankName}
                  onChange={(e) => {
                    setBankName(e.target.value);
                    setBankFormError(null);
                  }}
                  className="w-full py-2 border-b border-slate-300 focus:border-[#001259] focus:outline-none text-[14px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#001259] mb-2">
                  Account Type
                </label>
                <div className="flex items-center gap-6">
                  {(['Checking', 'Savings'] as const).map((type) => (
                    <label key={type} className="inline-flex items-center gap-2 cursor-pointer text-[14px]">
                      <input
                        type="radio"
                        name="bankAccountType"
                        className="cb-radio"
                        checked={accountType === type}
                        onChange={() => setAccountType(type)}
                      />
                      <span>{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#001259] mb-1">
                  9-Digit Routing Number
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="9 digits"
                  value={routingNumber}
                  onChange={(e) => {
                    setRoutingNumber(e.target.value.replace(/\D/g, '').slice(0, 9));
                    setBankFormError(null);
                  }}
                  className="w-full py-2 border-b border-slate-300 focus:border-[#001259] focus:outline-none text-[14px] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#001259] mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Account number"
                  value={accountNumber}
                  onChange={(e) => {
                    setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 17));
                    setBankFormError(null);
                  }}
                  className="w-full py-2 border-b border-slate-300 focus:border-[#001259] focus:outline-none text-[14px] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#001259] mb-1">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  value={accountHolderName}
                  onChange={(e) => {
                    setAccountHolderName(e.target.value.toUpperCase());
                    setBankFormError(null);
                  }}
                  className="w-full py-2 border-b border-slate-300 focus:border-[#001259] focus:outline-none text-[14px]"
                />
              </div>

              {bankFormError && (
                <p className="text-[12.5px] text-[#C62828]">{bankFormError}</p>
              )}

              <div className="flex items-center justify-center gap-4 pt-5">
                <button
                  type="button"
                  onClick={() => setDrawerScreen('method-list')}
                  className="min-w-[118px] px-6 py-2.5 rounded-full border border-[#7A94C2] bg-white text-[#001259] text-[12.5px] font-bold uppercase tracking-wide hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="min-w-[138px] px-7 py-2.5 rounded-full bg-[#001259] text-white text-[12.5px] font-bold uppercase tracking-wide hover:bg-[#001E7A] transition-colors cursor-pointer"
                >
                  SAVE ACCOUNT
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
