import { useEffect, useState } from 'react';
import { ChangePaymentFrequencyView } from './components/ChangePaymentFrequencyView';
import { CustomerSetupModal } from './components/CustomerSetupModal';
import { NeedHelpDrawer } from './components/NeedHelpDrawer';
import { PortalFooter } from './components/PortalFooter';
import { PortalHeader } from './components/PortalHeader';
import {
  BeneficiariesView,
  ContactUsView,
  DocumentsFormsView,
  LearnView,
  MakePaymentView,
  OverviewView,
  PolicyDetailsView,
} from './components/PortalPages';
import {
  Beneficiary,
  CustomerConfig,
  PaymentFrequency,
  PaymentMethodType,
  PortalPage,
  PortalState,
  SavedBankAccount,
  SavedCard,
} from './types/portal';
import {
  clearPortalState,
  createInitialPortalState,
  createUnconfiguredPortalState,
  formatCurrency,
  getFrequencyLabel,
  getMethodDisplayLabel,
  loadPortalState,
  savePortalState,
} from './utils/portalStorage';

export default function App() {
  const [portalState, setPortalState] = useState<PortalState>(
    () => loadPortalState() ?? createUnconfiguredPortalState()
  );
  const [activePage, setActivePage] = useState<PortalPage>('change-frequency');
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

  // Sync browser document title with custom portal domain
  useEffect(() => {
    if (portalState.isConfigured && portalState.customer.portalDomain) {
      document.title = `Policyholder Portal | ${portalState.customer.portalDomain}`;
    } else {
      document.title = `Policyholder Portal | ${portalState.customer.portalDomain}`;
    }
  }, [portalState.isConfigured, portalState.customer.portalDomain]);

  // Persist changes to localStorage
  useEffect(() => {
    savePortalState(portalState);
  }, [portalState]);

  const handleSaveCustomerSetup = (
    customer: CustomerConfig,
    frequency: PaymentFrequency,
    methodType: PaymentMethodType
  ) => {
    if (!portalState.isConfigured) {
      const configured = createInitialPortalState(customer, frequency, methodType);
      setPortalState({
        ...configured,
        savedCards: portalState.savedCards,
        savedBankAccounts: portalState.savedBankAccounts,
        selectedCardId: portalState.selectedCardId,
        selectedBankId: portalState.selectedBankId,
      });
    } else {
      setPortalState((prev) => ({
        ...prev,
        isConfigured: true,
        customer,
        currentFrequency: frequency,
        currentMethodType: methodType,
      }));
    }
    setIsCustomerModalOpen(false);
  };

  const handleResetToBlank = () => {
    clearPortalState();
    setPortalState(createUnconfiguredPortalState());
    setIsCustomerModalOpen(false);
    setActivePage('change-frequency');
  };

  const handleAddCard = (card: SavedCard) => {
    setPortalState((prev) => ({
      ...prev,
      savedCards: [...prev.savedCards, card],
      selectedCardId: card.id,
    }));
  };

  const handleDeleteCard = (cardId: string) => {
    setPortalState((prev) => ({
      ...prev,
      savedCards: prev.savedCards.filter((c) => c.id !== cardId),
      selectedCardId: prev.selectedCardId === cardId ? null : prev.selectedCardId,
    }));
  };

  const handleAddBankAccount = (bank: SavedBankAccount) => {
    setPortalState((prev) => ({
      ...prev,
      savedBankAccounts: [...prev.savedBankAccounts, bank],
      selectedBankId: bank.id,
    }));
  };

  const handleDeleteBankAccount = (bankId: string) => {
    setPortalState((prev) => ({
      ...prev,
      savedBankAccounts: prev.savedBankAccounts.filter((b) => b.id !== bankId),
      selectedBankId: prev.selectedBankId === bankId ? null : prev.selectedBankId,
    }));
  };

  const handleCommitFrequencyChange = (
    newFrequency: PaymentFrequency,
    newMethodType: PaymentMethodType,
    cardId: string | null,
    bankId: string | null,
    referenceCode: string
  ) => {
    setPortalState((prev) => {
      const card = prev.savedCards.find((c) => c.id === cardId);
      const bank = prev.savedBankAccounts.find((b) => b.id === bankId);
      const today = new Date().toLocaleDateString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
      });
      const amount = prev.customer.frequencyAmounts[newFrequency];
      const methodLabel = getMethodDisplayLabel(newMethodType, card, bank);

      return {
        ...prev,
        currentFrequency: newFrequency,
        currentMethodType: newMethodType,
        selectedCardId: cardId,
        selectedBankId: bankId,
        transactions: [
          {
            id: `tx-${Date.now()}`,
            date: today,
            description: `Frequency Changed to ${getFrequencyLabel(newFrequency)}`,
            methodLabel,
            amount,
            status: 'Updated',
            referenceCode,
          },
          ...prev.transactions,
        ],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: 'Payment Schedule Updated',
            message: `Your payment frequency is now ${getFrequencyLabel(newFrequency)} (${formatCurrency(amount)}) via ${methodLabel}.`,
            date: today,
            read: false,
          },
          ...prev.notifications,
        ],
      };
    });
  };

  const handleSubmitPayment = (amount: number, methodLabel: string, refCode: string) => {
    setPortalState((prev) => {
      const today = new Date().toLocaleDateString('en-US', {
        month: '2-digit',
        day: '2-digit',
        year: 'numeric',
      });
      return {
        ...prev,
        transactions: [
          {
            id: `tx-${Date.now()}`,
            date: today,
            description: 'One-Time Premium Payment',
            methodLabel,
            amount,
            status: 'Posted',
            referenceCode: refCode,
          },
          ...prev.transactions,
        ],
      };
    });
  };

  const handleSaveBeneficiaries = (list: Beneficiary[]) => {
    setPortalState((prev) => ({
      ...prev,
      beneficiaries: list,
    }));
  };

  const handleSubmitTicket = (subject: string, category: string, message: string) => {
    setPortalState((prev) => ({
      ...prev,
      supportTickets: [
        {
          id: `tkt-${Date.now()}`,
          subject,
          category,
          message,
          createdAt: new Date().toLocaleDateString('en-US'),
          status: 'Received',
        },
        ...prev.supportTickets,
      ],
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <PortalHeader
        insuredName={portalState.customer.insuredName}
        policyNumber={portalState.customer.policyNumber}
        portalDomain={portalState.customer.portalDomain}
        activePage={activePage}
        notifications={portalState.notifications}
        onNavigate={setActivePage}
        onMarkAllNotificationsRead={() =>
          setPortalState((prev) => ({
            ...prev,
            notifications: prev.notifications.map((n) => ({ ...n, read: true })),
          }))
        }
        onEditCustomer={() => setIsCustomerModalOpen(true)}
        onLogOut={handleResetToBlank}
      />

      {activePage === 'change-frequency' && (
        <ChangePaymentFrequencyView
          state={portalState}
          onNavigate={setActivePage}
          onOpenCustomerSetup={() => setIsCustomerModalOpen(true)}
          onAddCard={handleAddCard}
          onDeleteCard={handleDeleteCard}
          onAddBankAccount={handleAddBankAccount}
          onDeleteBankAccount={handleDeleteBankAccount}
          onCommitFrequencyChange={handleCommitFrequencyChange}
        />
      )}

      {activePage === 'overview' && (
        <OverviewView
          state={portalState}
          onNavigate={setActivePage}
          onEditCustomer={() => setIsCustomerModalOpen(true)}
        />
      )}

      {activePage === 'make-payment' && (
        <MakePaymentView
          state={portalState}
          onNavigate={setActivePage}
          onAddCard={handleAddCard}
          onDeleteCard={handleDeleteCard}
          onAddBankAccount={handleAddBankAccount}
          onDeleteBankAccount={handleDeleteBankAccount}
          onSubmitPayment={handleSubmitPayment}
        />
      )}

      {activePage === 'beneficiaries' && (
        <BeneficiariesView
          state={portalState}
          onNavigate={setActivePage}
          onSaveBeneficiaries={handleSaveBeneficiaries}
        />
      )}

      {activePage === 'policy-details' && (
        <PolicyDetailsView
          state={portalState}
          onNavigate={setActivePage}
          onEditCustomer={() => setIsCustomerModalOpen(true)}
        />
      )}

      {activePage === 'documents' && (
        <DocumentsFormsView state={portalState} onNavigate={setActivePage} />
      )}

      {activePage === 'learn' && (
        <LearnView state={portalState} onNavigate={setActivePage} />
      )}

      {activePage === 'contact' && (
        <ContactUsView
          state={portalState}
          onNavigate={setActivePage}
          onSubmitTicket={handleSubmitTicket}
        />
      )}

      <NeedHelpDrawer
        portalDomain={portalState.customer.portalDomain}
        policyNumber={portalState.customer.policyNumber || 'Not Set'}
        onNavigate={setActivePage}
      />

      <PortalFooter portalDomain={portalState.customer.portalDomain} />

      {isCustomerModalOpen && (
        <CustomerSetupModal
          isOpen={isCustomerModalOpen}
          isConfigured={portalState.isConfigured}
          customer={portalState.customer}
          currentFrequency={portalState.currentFrequency}
          currentMethodType={portalState.currentMethodType}
          onSave={handleSaveCustomerSetup}
          onResetBlank={handleResetToBlank}
          onClose={() => setIsCustomerModalOpen(false)}
        />
      )}
    </div>
  );
}
