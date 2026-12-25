import {
  CardBrand,
  CustomerConfig,
  FrequencyAmounts,
  PaymentFrequency,
  PaymentMethodType,
  PortalState,
  SavedBankAccount,
  SavedCard,
} from '../types/portal';

const STORAGE_KEY = 'lifeportal_custom_state_v1';

export function calculateFrequencyAmounts(annualAmount: number): FrequencyAmounts {
  const safeAnnual = Math.max(12, Number.isFinite(annualAmount) ? annualAmount : 0);
  // Standard life insurance modal factors: semi-annual ~0.50, quarterly ~0.25, monthly ~0.0834
  return {
    annual: Number(safeAnnual.toFixed(2)),
    'semi-annual': Number((safeAnnual * 0.5).toFixed(2)),
    quarterly: Number((safeAnnual * 0.25).toFixed(2)),
    monthly: Number((safeAnnual * 0.0834).toFixed(2)),
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function detectCardBrand(digits: string): CardBrand {
  const clean = digits.replace(/\D/g, '');
  if (/^3[47]/.test(clean)) return 'AMEX';
  if (/^6(?:011|5|4[4-9])/.test(clean)) return 'DISCOVER';
  if (/^(5[1-5]|2[2-7])/.test(clean)) return 'MASTERCARD';
  return 'VISA';
}

export function formatCardNumberDisplay(digits: string): string {
  const clean = digits.replace(/\D/g, '').slice(0, 16);
  const groups = clean.match(/.{1,4}/g);
  return groups ? groups.join(' ') : '';
}

export function formatMaskedCard(last4: string): string {
  return `XXXX-XXXX-XXXX-${last4.padStart(4, '0').slice(-4)}`;
}

export function normalizeExpiryToFullYear(mmYY: string): string {
  const digits = mmYY.replace(/\D/g, '');
  if (digits.length < 4) return mmYY;
  const mm = digits.slice(0, 2);
  const yy = digits.slice(2, 4);
  return `${mm}/20${yy}`;
}

export function getFrequencyLabel(freq: PaymentFrequency): string {
  switch (freq) {
    case 'annual':
      return 'Annual';
    case 'semi-annual':
      return 'Semi-annual';
    case 'quarterly':
      return 'Quarterly';
    case 'monthly':
      return 'Monthly';
  }
}

export function getMethodDisplayLabel(
  methodType: PaymentMethodType,
  card: SavedCard | undefined,
  bank: SavedBankAccount | undefined
): string {
  if (methodType === 'direct-billing') {
    return 'Direct Billing';
  }
  if (methodType === 'credit-card') {
    return card
      ? `Credit Card (${card.maskedNumber} | Expire: ${card.expiry})`
      : 'Credit Card';
  }
  return bank
    ? `Bank Draft (${bank.bankName} ${bank.accountType} ••••${bank.accountLast4})`
    : 'Bank Draft';
}

export function createUnconfiguredPortalState(): PortalState {
  const today = new Date();
  const formattedToday = today.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
  });
  const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 15)
    .toISOString()
    .slice(0, 10);

  return {
    isConfigured: false,
    customer: {
      insuredName: '',
      policyNumber: '',
      planName: 'Term Life Policy',
      coverageAmount: 0,
      issueDate: today.toISOString().slice(0, 10),
      nextDueDate: nextMonth,
      email: '',
      phone: '',
      address: '',
      portalDomain: 'portal.customdomain.com',
      frequencyAmounts: {
        annual: 0,
        'semi-annual': 0,
        quarterly: 0,
        monthly: 0,
      },
    },
    currentFrequency: 'monthly',
    currentMethodType: 'direct-billing',
    selectedCardId: null,
    selectedBankId: null,
    savedCards: [],
    savedBankAccounts: [],
    beneficiaries: [],
    transactions: [],
    documents: [
      {
        id: 'doc-consent',
        title: 'Electronic Delivery & Billing Authorization Form',
        category: 'Forms',
        date: formattedToday,
        fileSize: '142 KB',
        summary: 'Electronic consent and authorization disclosures for your custom policyholder portal.',
      },
    ],
    notifications: [
      {
        id: 'notif-setup',
        title: 'Complete Customer Setup',
        message: 'Click "Edit Customer & Domain" in the header to enter custom insured info, policy number, premium amounts, and domain.',
        date: formattedToday,
        read: false,
      },
    ],
    supportTickets: [],
  };
}

export function createInitialPortalState(
  customer: CustomerConfig,
  initialFrequency: PaymentFrequency = 'monthly',
  initialMethodType: PaymentMethodType = 'direct-billing'
): PortalState {
  const today = new Date();
  const formattedToday = today.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
  });
  const initialAmount = customer.frequencyAmounts[initialFrequency];

  return {
    isConfigured: true,
    customer,
    currentFrequency: initialFrequency,
    currentMethodType: initialMethodType,
    selectedCardId: null,
    selectedBankId: null,
    savedCards: [],
    savedBankAccounts: [],
    beneficiaries: [
      {
        id: 'ben-1',
        name: 'Add Primary Beneficiary',
        relationship: 'Unassigned',
        tier: 'Primary',
        sharePercent: 100,
      },
    ],
    transactions: [
      {
        id: 'tx-init',
        date: formattedToday,
        description: `${getFrequencyLabel(initialFrequency)} Premium Schedule Initialized`,
        methodLabel: initialMethodType === 'direct-billing' ? 'Direct Billing' : 'Auto-Pay',
        amount: initialAmount,
        status: 'Scheduled',
        referenceCode: `REF-${customer.policyNumber.slice(-4) || '1001'}-01`,
      },
    ],
    documents: [
      {
        id: 'doc-schedule',
        title: `Policy Schedule & Declarations — #${customer.policyNumber}`,
        category: 'Policy Contract',
        date: customer.issueDate || formattedToday,
        fileSize: '428 KB',
        summary: `Official policy declarations for ${customer.insuredName} under ${customer.planName} (${formatCurrency(customer.coverageAmount)} coverage).`,
      },
      {
        id: 'doc-billing',
        title: 'Current Billing & Payment Frequency Notice',
        category: 'Billing Statements',
        date: formattedToday,
        fileSize: '186 KB',
        summary: `Active ${getFrequencyLabel(initialFrequency)} schedule of ${formatCurrency(initialAmount)} managed via ${customer.portalDomain}.`,
      },
      {
        id: 'doc-consent',
        title: 'Electronic Delivery & Billing Authorization Form',
        category: 'Forms',
        date: formattedToday,
        fileSize: '142 KB',
        summary: `Electronic consent and authorization disclosures for policyholder portal ${customer.portalDomain}.`,
      },
      {
        id: 'doc-annual',
        title: 'Annual Policy Valuation & Benefit Summary',
        category: 'Tax & Notices',
        date: formattedToday,
        fileSize: '310 KB',
        summary: `Annual summary of premiums paid, coverage status, and beneficiary designations for Policy #${customer.policyNumber}.`,
      },
    ],
    notifications: [
      {
        id: 'notif-1',
        title: 'Portal Account Configured',
        message: `Policy #${customer.policyNumber} is active on ${customer.portalDomain}. Review your payment frequency or update billing details anytime.`,
        date: formattedToday,
        read: false,
      },
      {
        id: 'notif-2',
        title: 'Upcoming Payment Due Date',
        message: `Next ${getFrequencyLabel(initialFrequency).toLowerCase()} installment of ${formatCurrency(initialAmount)} is scheduled for ${customer.nextDueDate}.`,
        date: formattedToday,
        read: false,
      },
    ],
    supportTickets: [],
  };
}

export function loadPortalState(): PortalState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PortalState;
    if (typeof parsed.isConfigured !== 'boolean') {
      parsed.isConfigured = Boolean(parsed.customer?.insuredName);
    }
    return parsed;
  } catch {
    return null;
  }
}

export function savePortalState(state: PortalState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearPortalState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function generateReferenceCode(prefix = 'CBF'): string {
  const num = Math.floor(10000000 + Math.random() * 90000000);
  return `${prefix}-${num}`;
}
