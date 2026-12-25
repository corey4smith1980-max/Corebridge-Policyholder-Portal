export type PaymentFrequency = 'annual' | 'semi-annual' | 'quarterly' | 'monthly';

export type PaymentMethodType = 'bank-draft' | 'credit-card' | 'direct-billing';

export type CardBrand = 'VISA' | 'MASTERCARD' | 'DISCOVER' | 'AMEX';

export type PortalPage =
  | 'overview'
  | 'change-frequency'
  | 'make-payment'
  | 'beneficiaries'
  | 'policy-details'
  | 'learn'
  | 'documents'
  | 'contact';

export interface FrequencyAmounts {
  annual: number;
  'semi-annual': number;
  quarterly: number;
  monthly: number;
}

export interface CustomerConfig {
  insuredName: string;
  policyNumber: string;
  planName: string;
  coverageAmount: number;
  issueDate: string;
  nextDueDate: string;
  email: string;
  phone: string;
  address: string;
  portalDomain: string;
  frequencyAmounts: FrequencyAmounts;
}

export interface SavedCard {
  id: string;
  last4: string;
  maskedNumber: string;
  expiry: string; // MM/YYYY
  cardholderName: string;
  brand: CardBrand;
  zip: string;
}

export interface SavedBankAccount {
  id: string;
  bankName: string;
  accountType: 'Checking' | 'Savings';
  routingLast4: string;
  accountLast4: string;
  accountHolderName: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  relationship: string;
  tier: 'Primary' | 'Contingent';
  sharePercent: number;
}

export interface BillingTransaction {
  id: string;
  date: string;
  description: string;
  methodLabel: string;
  amount: number;
  status: 'Posted' | 'Scheduled' | 'Updated';
  referenceCode: string;
}

export interface PolicyDocument {
  id: string;
  title: string;
  category: 'Policy Contract' | 'Billing Statements' | 'Tax & Notices' | 'Forms';
  date: string;
  fileSize: string;
  summary: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  createdAt: string;
  status: 'Received';
}

export interface PortalState {
  isConfigured: boolean;
  customer: CustomerConfig;
  currentFrequency: PaymentFrequency;
  currentMethodType: PaymentMethodType;
  selectedCardId: string | null;
  selectedBankId: string | null;
  savedCards: SavedCard[];
  savedBankAccounts: SavedBankAccount[];
  beneficiaries: Beneficiary[];
  transactions: BillingTransaction[];
  documents: PolicyDocument[];
  notifications: NotificationItem[];
  supportTickets: SupportTicket[];
}
