import React, { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, User } from 'lucide-react';
import { CorebridgeLogo } from './BrandLogo';
import { NotificationItem, PortalPage } from '../types/portal';

interface PortalHeaderProps {
  insuredName: string;
  policyNumber: string;
  portalDomain: string;
  activePage: PortalPage;
  notifications: NotificationItem[];
  onNavigate: (page: PortalPage) => void;
  onMarkAllNotificationsRead: () => void;
  onEditCustomer: () => void;
  onLogOut: () => void;
}

export const PortalHeader: React.FC<PortalHeaderProps> = ({
  insuredName,
  policyNumber,
  portalDomain,
  activePage,
  notifications,
  onNavigate,
  onMarkAllNotificationsRead,
  onEditCustomer,
  onLogOut,
}) => {
  const [openMenu, setOpenMenu] = useState<
    null | 'manage' | 'documents' | 'contact' | 'notifications' | 'profile'
  >(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const toggleMenu = (
    menu: 'manage' | 'documents' | 'contact' | 'notifications' | 'profile'
  ) => {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const navigateAndClose = (page: PortalPage) => {
    setOpenMenu(null);
    onNavigate(page);
  };

  const isManageActive = [
    'change-frequency',
    'make-payment',
    'beneficiaries',
    'policy-details',
  ].includes(activePage);

  return (
    <header ref={headerRef} className="bg-white border-b border-slate-200/80 relative z-30 no-print">
      {/* Top Utility Row */}
      <div className="max-w-[1260px] mx-auto px-6 pt-2 flex items-center justify-between">
        <span className="text-[11px] text-[#556070] truncate max-w-[260px]">
          {portalDomain}
        </span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onEditCustomer}
            className="text-[11.5px] font-semibold text-[#0056B3] hover:underline cursor-pointer whitespace-nowrap"
          >
            Edit Customer &amp; Domain
          </button>
          <button
            type="button"
            onClick={onLogOut}
            className="text-[11.5px] font-bold text-[#001259] hover:underline cursor-pointer whitespace-nowrap"
          >
            Log Out
          </button>
        </div>
      </div>

      {/* Main 3-Zone Navigation Row */}
      <div className="max-w-[1260px] mx-auto px-6 h-[64px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigateAndClose('overview')}
          className="text-left cursor-pointer shrink-0 focus:outline-none"
          aria-label="Go to Overview"
        >
          <CorebridgeLogo />
        </button>

        {/* Zone 2 & 3 Right Cluster matching screenshot layout */}
        <div className="flex items-center gap-7 lg:gap-8">
          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-7">
            <button
              type="button"
              onClick={() => navigateAndClose('overview')}
              className={`text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors ${
                activePage === 'overview'
                  ? 'text-[#001259] border-b-2 border-[#001259]'
                  : 'text-[#001259] hover:text-[#0056B3]'
              }`}
            >
              Overview
            </button>

            {/* Manage Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('manage')}
                className={`inline-flex items-center gap-1 text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors ${
                  isManageActive
                    ? 'text-[#001259] border-b-2 border-[#001259]'
                    : 'text-[#001259] hover:text-[#0056B3]'
                }`}
              >
                <span>Manage</span>
                <ChevronDown className="w-3.5 h-3.5 stroke-[2.2]" />
              </button>

              {openMenu === 'manage' && (
                <div className="absolute left-0 top-full mt-2 w-60 bg-white border border-slate-200 shadow-lg py-1.5 z-40">
                  <button
                    type="button"
                    onClick={() => navigateAndClose('change-frequency')}
                    className={`w-full text-left px-4 py-2.5 text-[13px] cursor-pointer hover:bg-[#F2F5F9] ${
                      activePage === 'change-frequency'
                        ? 'font-bold text-[#001259] bg-[#F2F5F9]'
                        : 'text-[#222A35]'
                    }`}
                  >
                    Change Payment Frequency
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateAndClose('make-payment')}
                    className={`w-full text-left px-4 py-2.5 text-[13px] cursor-pointer hover:bg-[#F2F5F9] ${
                      activePage === 'make-payment'
                        ? 'font-bold text-[#001259] bg-[#F2F5F9]'
                        : 'text-[#222A35]'
                    }`}
                  >
                    Make a Payment
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateAndClose('beneficiaries')}
                    className={`w-full text-left px-4 py-2.5 text-[13px] cursor-pointer hover:bg-[#F2F5F9] ${
                      activePage === 'beneficiaries'
                        ? 'font-bold text-[#001259] bg-[#F2F5F9]'
                        : 'text-[#222A35]'
                    }`}
                  >
                    Beneficiaries
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateAndClose('policy-details')}
                    className={`w-full text-left px-4 py-2.5 text-[13px] cursor-pointer hover:bg-[#F2F5F9] ${
                      activePage === 'policy-details'
                        ? 'font-bold text-[#001259] bg-[#F2F5F9]'
                        : 'text-[#222A35]'
                    }`}
                  >
                    Policy Details
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigateAndClose('learn')}
              className={`text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors ${
                activePage === 'learn'
                  ? 'text-[#001259] border-b-2 border-[#001259]'
                  : 'text-[#001259] hover:text-[#0056B3]'
              }`}
            >
              Learn
            </button>

            {/* Documents & Forms Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('documents')}
                className={`inline-flex items-center gap-1 text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors ${
                  activePage === 'documents'
                    ? 'text-[#001259] border-b-2 border-[#001259]'
                    : 'text-[#001259] hover:text-[#0056B3]'
                }`}
              >
                <span>Documents &amp; Forms</span>
                <ChevronDown className="w-3.5 h-3.5 stroke-[2.2]" />
              </button>

              {openMenu === 'documents' && (
                <div className="absolute left-0 top-full mt-2 w-56 bg-white border border-slate-200 shadow-lg py-1.5 z-40">
                  <button
                    type="button"
                    onClick={() => navigateAndClose('documents')}
                    className="w-full text-left px-4 py-2.5 text-[13px] text-[#222A35] hover:bg-[#F2F5F9] cursor-pointer"
                  >
                    Policy Documents
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateAndClose('documents')}
                    className="w-full text-left px-4 py-2.5 text-[13px] text-[#222A35] hover:bg-[#F2F5F9] cursor-pointer"
                  >
                    Billing &amp; Tax Statements
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateAndClose('documents')}
                    className="w-full text-left px-4 py-2.5 text-[13px] text-[#222A35] hover:bg-[#F2F5F9] cursor-pointer"
                  >
                    Downloadable Forms
                  </button>
                </div>
              )}
            </div>

            {/* Contact Us Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('contact')}
                className={`inline-flex items-center gap-1 text-[13.5px] font-semibold whitespace-nowrap shrink-0 cursor-pointer py-1 transition-colors ${
                  activePage === 'contact'
                    ? 'text-[#001259] border-b-2 border-[#001259]'
                    : 'text-[#001259] hover:text-[#0056B3]'
                }`}
              >
                <span>Contact Us</span>
                <ChevronDown className="w-3.5 h-3.5 stroke-[2.2]" />
              </button>

              {openMenu === 'contact' && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 shadow-lg py-1.5 z-40">
                  <button
                    type="button"
                    onClick={() => navigateAndClose('contact')}
                    className="w-full text-left px-4 py-2.5 text-[13px] text-[#222A35] hover:bg-[#F2F5F9] cursor-pointer"
                  >
                    Customer Service Center
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateAndClose('contact')}
                    className="w-full text-left px-4 py-2.5 text-[13px] text-[#222A35] hover:bg-[#F2F5F9] cursor-pointer"
                  >
                    Send Secure Inquiry
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Right Icons: Purple Bell & User Profile Dropdown */}
          <div className="flex items-center gap-5 shrink-0">
            {/* Bell Icon */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('notifications')}
                className="relative p-1.5 text-[#7E22CE] hover:text-[#5B21B6] transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-[22px] h-[22px] stroke-[1.6]" />
                {unreadCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#001259] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {openMenu === 'notifications' && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-slate-200 shadow-xl z-40">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#001259]">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={onMarkAllNotificationsRead}
                        className="text-[11.5px] font-semibold text-[#0056B3] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-[13px] text-[#556070]">
                        No new notifications.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 ${n.read ? 'bg-white' : 'bg-[#F2F5F9]/70'}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12.5px] font-semibold text-[#001259]">
                              {n.title}
                            </span>
                            <span className="text-[11px] text-[#556070] tabular-nums">{n.date}</span>
                          </div>
                          <p className="text-[12px] text-[#556070] mt-1 leading-relaxed">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('profile')}
                className="inline-flex items-center gap-1 p-1 text-[#001259] hover:text-[#0056B3] transition-colors cursor-pointer"
                aria-label="Account profile menu"
              >
                <User className="w-[22px] h-[22px] stroke-[1.5]" />
                <ChevronDown className="w-3 h-3 stroke-[2.2]" />
              </button>

              {openMenu === 'profile' && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-slate-200 shadow-xl py-2 z-40">
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <div className="text-[12.5px] font-bold text-[#001259] truncate">
                      {insuredName || 'Customer Setup Pending'}
                    </div>
                    <div className="text-[11.5px] text-[#556070] tabular-nums mt-0.5">
                      Policy #: {policyNumber || 'Not Set'}
                    </div>
                    <div className="text-[11px] text-[#0056B3] truncate mt-0.5">
                      {portalDomain}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onEditCustomer();
                    }}
                    className="w-full text-left px-4 py-2.5 text-[13px] text-[#222A35] hover:bg-[#F2F5F9] cursor-pointer"
                  >
                    Edit Customer &amp; Domain Info
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateAndClose('change-frequency')}
                    className="w-full text-left px-4 py-2.5 text-[13px] text-[#222A35] hover:bg-[#F2F5F9] cursor-pointer"
                  >
                    Payment &amp; Billing Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateAndClose('policy-details')}
                    className="w-full text-left px-4 py-2.5 text-[13px] text-[#222A35] hover:bg-[#F2F5F9] cursor-pointer"
                  >
                    Policy Details
                  </button>
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenMenu(null);
                        onLogOut();
                      }}
                      className="w-full text-left px-4 py-2 text-[13px] font-semibold text-[#C62828] hover:bg-red-50 cursor-pointer"
                    >
                      Log Out / Reset Customer
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-[12.5px] font-semibold text-[#001259]">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'change-frequency', label: 'Payment Frequency' },
            { id: 'make-payment', label: 'Make Payment' },
            { id: 'documents', label: 'Documents' },
            { id: 'learn', label: 'Learn' },
            { id: 'contact', label: 'Contact' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => navigateAndClose(item.id)}
            className={`whitespace-nowrap shrink-0 py-1 ${
              activePage === item.id ? 'underline underline-offset-4' : ''
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};
