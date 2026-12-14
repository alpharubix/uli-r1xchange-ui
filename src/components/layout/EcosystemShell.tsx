import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  BadgeIndianRupee,
  Bell,
  Building2,
  CheckCircle2,
  ChevronDown,
  Compass,
  CreditCard,
  FileCheck2,
  FileSpreadsheet,
  IndianRupee,
  Landmark,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Ticket,
  Users,
  Briefcase,
  X,
  Zap,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { PERSONA_PRESETS } from '../../data/seedData';
import { PersonaId, PortalId, ProductId } from '../../types/ecosystem';
import { EventBusInspectorDrawer } from '../shared/EventBusInspectorDrawer';
import { PitchTourOverlay } from '../shared/PitchTourOverlay';
import { StatusBadge } from '../shared/StatusBadge';
import uliIcon from '../../assets/ULI_icon.svg';

interface PortalMeta {
  id: PortalId;
  name: string;
  domain: string;
  tagline: string;
  accent: string;
  productKey?: ProductId;
  navItems: Array<{ to: string; label: string; icon: React.ReactNode }>;
}

const PORTALS: Record<PortalId, PortalMeta> = {
  uli: {
    id: 'uli',
    name: 'ULI Platform',
    domain: 'uli.r1xchange.com',
    tagline: 'One login, one bill, one business profile',
    accent: '#1D4077',
    navItems: [
      { to: '/uli/launcher', label: 'Product Launcher', icon: <LayoutDashboard className="h-4 w-4" /> },
      { to: '/uli/billing', label: 'Plans & Checkout', icon: <CreditCard className="h-4 w-4" /> },
      { to: '/uli/profile', label: 'Business Profile & RBAC', icon: <Building2 className="h-4 w-4" /> },
      { to: '/uli/consents', label: 'Consent & Audit Log', icon: <ShieldCheck className="h-4 w-4" /> },
      { to: '/uli/support', label: 'Alerts & R1X Ops', icon: <Bell className="h-4 w-4" /> },
    ],
  },
  ocen: {
    id: 'ocen',
    name: 'OCEN Logic',
    domain: 'OCENLogic.com',
    tagline: 'ERP synced from Tally Ledger',
    accent: '#0B7A69',
    productKey: 'ocen_logic',
    navItems: [
      { to: '/ocen/dashboard', label: 'ERP Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
      { to: '/ocen/accounts', label: 'Accounts', icon: <Building2 className="h-4 w-4" /> },
      { to: '/ocen/contacts', label: 'Contacts', icon: <Users className="h-4 w-4" /> },
      { to: '/ocen/deals', label: 'Deals', icon: <Briefcase className="h-4 w-4" /> },
      { to: '/ocen/tickets', label: 'Tickets', icon: <Ticket className="h-4 w-4" /> },
      { to: '/ocen/ledger', label: 'Ledger & Tally Sync', icon: <FileSpreadsheet className="h-4 w-4" /> },
    ],
  },
  crisp: {
    id: 'crisp',
    name: 'CRISP',
    domain: 'CheckCRISP.com',
    tagline: 'Credit Intelligence & Underwriting',
    accent: '#2B62C9',
    productKey: 'crisp',
    navItems: [
      { to: '/crisp/dashboard', label: 'Checks & History', icon: <LayoutDashboard className="h-4 w-4" /> },
      { to: '/crisp/check/bsa', label: 'Run BSA Check', icon: <FileCheck2 className="h-4 w-4" /> },
      { to: '/crisp/check/gst', label: 'Run GST / ITR / CIBIL', icon: <Zap className="h-4 w-4" /> },
      { to: '/crisp/money/save', label: 'Anchor Money Flows', icon: <BadgeIndianRupee className="h-4 w-4" /> },
    ],
  },
  girosafe: {
    id: 'girosafe',
    name: 'GiroSafe',
    domain: 'Girosafe.com',
    tagline: 'NACH Mandate & Invoice Collection',
    accent: '#B4530A',
    productKey: 'girosafe',
    navItems: [
      { to: '/girosafe/dashboard', label: 'Collection Hub', icon: <LayoutDashboard className="h-4 w-4" /> },
      { to: '/girosafe/kyc', label: 'Seller KYC', icon: <ShieldCheck className="h-4 w-4" /> },
      { to: '/girosafe/mandates', label: 'Buyer Mandates (UMRN)', icon: <Landmark className="h-4 w-4" /> },
      { to: '/girosafe/collections', label: '8-State Debit Workbench', icon: <IndianRupee className="h-4 w-4" /> },
      { to: '/girosafe/billing', label: 'Monthly Usage Billing', icon: <CreditCard className="h-4 w-4" /> },
    ],
  },
  buyer: {
    id: 'buyer',
    name: 'Buyer Bank Portal',
    domain: 'mandate.giropie.in',
    tagline: 'Retailer Bank OTP & Debit Schedule Control',
    accent: '#12294D',
    navItems: [
      { to: '/buyer-portal/lifecare-open-250k', label: 'Mandate Consent Link', icon: <ShieldCheck className="h-4 w-4" /> },
    ],
  },
};

export const EcosystemShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    activePersona,
    entryMode,
    setEntryMode,
    switchPersona,
    setInspectorOpen,
    tourOpen,
    setTourOpen,
    setTourStep,
    resetDemoState,
    signOut,
    toast,
    dismissToast,
  } = useEcosystem();

  const location = useLocation();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  const activePortalId: PortalId = location.pathname.startsWith('/ocen')
    ? 'ocen'
    : location.pathname.startsWith('/crisp')
    ? 'crisp'
    : location.pathname.startsWith('/girosafe')
    ? 'girosafe'
    : location.pathname.startsWith('/buyer-portal')
    ? 'buyer'
    : 'uli';

  const portal = PORTALS[activePortalId];
  const entitlement = portal.productKey
    ? state.entitlements.find((e) => e.product === portal.productKey)
    : undefined;

  const isAuthPage =
    location.pathname === '/' ||
    location.pathname === '/landing' ||
    location.pathname.startsWith('/auth');
  const pendingReviewCount = state.tallyCandidates.filter((c) => !c.resolved).length;
  const openDisputeCount = state.invoices.filter((i) => i.status === 'on_hold' || i.status === 'inquiry').length;

  const jumpPortal = (id: PortalId) => {
    setMobileNavOpen(false);
    if (id === 'uli') navigate('/uli/launcher');
    if (id === 'ocen') navigate('/ocen/dashboard');
    if (id === 'crisp') navigate('/crisp/dashboard');
    if (id === 'girosafe') navigate('/girosafe/dashboard');
    if (id === 'buyer') navigate('/buyer-portal/lifecare-open-250k');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAFD] text-[#1B2433]">
      {/* Clean Top Product Navigation Bar (Only shown inside authenticated workspace) */}
      {!isAuthPage && (
        <div className="sticky top-0 z-30 border-b border-[#E3E9F2] bg-white/95 backdrop-blur-sm text-[#1B2433]">
          <div className="flex items-center justify-between gap-2 px-4 lg:px-6 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => navigate('/')}
                className="rounded-md px-2.5 py-1 text-xs font-medium text-[#5A6675] hover:bg-[#F2F6FB] hover:text-[#0F2744]"
              >
                Home
              </button>
              {(['uli', 'ocen', 'crisp', 'girosafe'] as PortalId[]).map((pid) => {
                const p = PORTALS[pid];
                const active = pid === activePortalId;
                return (
                  <button
                    key={pid}
                    onClick={() => jumpPortal(pid)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-all ${
                      active ? 'text-white shadow-sm' : 'text-[#5A6675] hover:text-[#0F2744] hover:bg-[#F2F6FB]'
                    }`}
                    style={active ? { backgroundColor: p.accent } : undefined}
                  >
                    {p.name.replace(' Platform', '')}
                  </button>
                );
              })}
            </div>

            <div className="relative flex items-center gap-2">
              <button
                onClick={() => setDemoMenuOpen(!demoMenuOpen)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFD] px-3 py-1.5 text-[11px] font-semibold text-[#374659] hover:border-[#0F2744]"
              >
                <span>Demo Controls</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {demoMenuOpen && (
                <div className="absolute right-0 top-9 z-40 w-72 rounded-xl border border-[#DCE4EF] bg-white p-3.5 shadow-elevated space-y-3 text-xs">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A6675]">
                      Active Account Persona
                    </div>
                    <select
                      value={activePersona}
                      onChange={(e) => {
                        const next = e.target.value as PersonaId;
                        switchPersona(next);
                        jumpPortal(PERSONA_PRESETS[next].defaultPortal);
                        setDemoMenuOpen(false);
                      }}
                      className="mt-1 w-full rounded-lg border border-[#DCE4EF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0F2744]"
                    >
                      {Object.values(PERSONA_PRESETS).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => {
                        jumpPortal('buyer');
                        setDemoMenuOpen(false);
                      }}
                      className="rounded-lg border border-[#DCE4EF] px-2.5 py-1.5 font-medium text-[#0F2744] hover:bg-[#F2F6FB]"
                    >
                      Buyer View
                    </button>
                    <button
                      onClick={() => setEntryMode(entryMode === 'uli' ? 'standalone' : 'uli')}
                      className="rounded-lg border border-[#DCE4EF] px-2.5 py-1.5 font-medium text-[#0F2744] hover:bg-[#F2F6FB]"
                    >
                      {entryMode === 'uli' ? 'Mode: Unified' : 'Mode: Standalone'}
                    </button>
                    <button
                      onClick={() => {
                        setTourOpen(!tourOpen);
                        if (!tourOpen) {
                          setTourStep(0);
                          navigate('/uli/launcher');
                        }
                        setDemoMenuOpen(false);
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#EAF0FC] px-2.5 py-1.5 font-semibold text-[#2B62C9]"
                    >
                      <Compass className="h-3.5 w-3.5" />
                      Pitch Tour
                    </button>
                    <button
                      onClick={() => {
                        setInspectorOpen(true);
                        setDemoMenuOpen(false);
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#E6F4F1] px-2.5 py-1.5 font-semibold text-[#0B7A69]"
                    >
                      <Activity className="h-3.5 w-3.5" />
                      Event Log
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      resetDemoState();
                      setDemoMenuOpen(false);
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DCE4EF] py-1.5 text-[11px] font-semibold text-[#5A6675] hover:text-[#0F2744]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset Sample Data
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Portal Chrome */}
      {isAuthPage ? (
        <main className="flex-1">{children}</main>
      ) : (
        <div className="flex flex-1">
          {/* Sidebar */}
          <aside
            className={`fixed inset-y-0 left-0 z-20 w-64 transform border-r border-[#D5DCE6] bg-white transition-transform lg:static lg:translate-x-0 ${
              mobileNavOpen ? 'translate-x-0 pt-14' : '-translate-x-full'
            }`}
          >
            <div className="flex h-full flex-col">
              {/* Brand Header */}
              <div className="border-b border-[#D5DCE6] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {portal.id === 'uli' ? (
                      <img
                        src={uliIcon}
                        alt="ULI Logo"
                        className="h-9 w-9 shrink-0 rounded-xl"
                      />
                    ) : (
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-white font-extrabold text-sm shadow-sm"
                        style={{ backgroundColor: portal.accent }}
                      >
                        {portal.id === 'ocen'
                          ? 'OL'
                          : portal.id === 'crisp'
                          ? 'CR'
                          : portal.id === 'girosafe'
                          ? 'GS'
                          : 'BY'}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-extrabold text-[#12294D] leading-tight">
                        {portal.name}
                      </div>
                      <div className="text-[11px] text-[#5A6675]">{portal.tagline}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setMobileNavOpen(false)}
                    className="lg:hidden rounded-lg p-1 text-[#5A6675]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
                <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#5A6675]">
                  {entryMode === 'standalone' && activePortalId !== 'uli'
                    ? 'Standalone Product Menu'
                    : 'Portal Navigation'}
                </div>

                {portal.navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                        isActive
                          ? 'text-white shadow-sm'
                          : 'text-[#1B2433] hover:bg-[#EEF2F7]'
                      }`
                    }
                    style={({ isActive }) =>
                      isActive ? { backgroundColor: portal.accent } : undefined
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      {item.icon}
                      <span>{item.label}</span>
                    </span>
                    {item.to === '/ocen/ledger' && pendingReviewCount > 0 && (
                      <span className="rounded-full bg-[#B4530A] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {pendingReviewCount}
                      </span>
                    )}
                    {item.to === '/girosafe/collections' && openDisputeCount > 0 && (
                      <span className="rounded-full bg-[#B3261E] px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {openDisputeCount}
                      </span>
                    )}
                  </NavLink>
                ))}

                {/* Cross-Product Switcher inside Sidebar ONLY when Unified ULI Mode is active (Slide 6) */}
                {entryMode === 'uli' && activePortalId !== 'buyer' && (
                  <div className="pt-5">
                    <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#5A6675]">
                      ULI Connected Products
                    </div>
                    <div className="space-y-1">
                      {(['uli', 'ocen', 'crisp', 'girosafe'] as PortalId[]).map((pid) => {
                        const p = PORTALS[pid];
                        const ent = p.productKey
                          ? state.entitlements.find((e) => e.product === p.productKey)
                          : undefined;
                        const active = pid === activePortalId;
                        return (
                          <button
                            key={pid}
                            onClick={() => jumpPortal(pid)}
                            className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-all ${
                              active
                                ? 'bg-[#EEF2F7] font-bold text-[#12294D]'
                                : 'text-[#5A6675] hover:bg-[#EEF2F7]/70 hover:text-[#12294D]'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: p.accent }}
                              />
                              <span>{p.name.replace(' Platform', '')}</span>
                            </span>
                            {ent ? (
                              <span
                                className={`text-[10px] font-semibold ${
                                  ent.lifecycle === 'active'
                                    ? 'text-[#0B7A69]'
                                    : ent.lifecycle === 'closed'
                                    ? 'text-[#5A6675]'
                                    : 'text-[#B4530A]'
                                }`}
                              >
                                {ent.product === 'crisp'
                                  ? `${ent.reportCredits || 0} cr`
                                  : ent.lifecycle === 'active'
                                  ? 'Active'
                                  : ent.lifecycle === 'read_only_grace'
                                  ? 'Grace'
                                  : 'Locked'}
                              </span>
                            ) : (
                              <Layers className="h-3 w-3 text-[#1D4077]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {entryMode === 'standalone' && activePortalId !== 'uli' && (
                  <div className="mt-5 rounded-xl border border-dashed border-[#D5DCE6] bg-[#F8FAFC] p-3 text-[11px] text-[#5A6675]">
                    <div className="font-bold text-[#12294D]">Standalone Front Door</div>
                    <p className="mt-1">
                      Showing {portal.domain} on its own—only this product&apos;s menu and checkout appear (Slide 6).
                    </p>
                    <button
                      onClick={() => {
                        setEntryMode('uli');
                        navigate('/uli/launcher');
                      }}
                      className="mt-2 font-semibold text-[#1D4077] hover:underline"
                    >
                      Move into ULI with same account →
                    </button>
                  </div>
                )}
              </nav>

              {/* Tenant Footer */}
              <div className="border-t border-[#D5DCE6] p-3.5 bg-[#F8FAFC]">
                <div className="text-xs font-bold text-[#12294D] truncate">{state.company.name}</div>
                <div className="mt-0.5 flex items-center justify-between text-[11px] text-[#5A6675]">
                  <span className="font-mono">{state.company.gstin}</span>
                  <span className="capitalize">{state.company.role.replace('_', ' ')}</span>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-[#D5DCE6] pt-2">
                  <button
                    onClick={() => navigate('/')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1D4077] hover:underline"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Landing / Sign In
                  </button>
                  <button
                    onClick={() => {
                      signOut();
                      navigate('/');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5A6675] hover:text-[#B3261E]"
                  >
                    <LogOut className="h-3 w-3" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Right Workspace Column */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Top Context Bar */}
            <header className="flex items-center justify-between border-b border-[#D5DCE6] bg-white px-4 lg:px-6 py-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileNavOpen(true)}
                  className="lg:hidden rounded-lg border border-[#D5DCE6] p-1.5 text-[#12294D]"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: portal.accent }}
                  />
                  <span className="text-xs font-semibold text-[#12294D]">
                    {portal.name}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {entitlement && (
                  <StatusBadge
                    label={
                      entitlement.product === 'crisp'
                        ? `CRISP Credits: ${entitlement.reportCredits || 0}`
                        : `Plan: ${entitlement.lifecycle.replace(/_/g, ' ')}`
                    }
                    tone={
                      entitlement.lifecycle === 'active'
                        ? 'emerald'
                        : entitlement.lifecycle === 'closed'
                        ? 'crimson'
                        : 'amber'
                    }
                  />
                )}
                <span className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#EEF2F7] px-2.5 py-1 text-[11px] font-semibold text-[#12294D]">
                  <CheckCircle2 className="h-3 w-3 text-[#0B7A69]" />
                  SSO: {state.company.contactName}
                </span>
              </div>
            </header>

            {/* Subscription Expiry Lifecycle Banners (Slide 5) */}
            {entitlement && entitlement.lifecycle === 'expiring_soon' && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F6D3AA] bg-[#FEF3E7] px-6 py-2.5 text-xs text-[#B4530A]">
                <div className="flex items-center gap-2 font-medium">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    <strong>Renewal Reminder (Slide 5):</strong> Your {portal.name} subscription expires on{' '}
                    <strong>{entitlement.validUntil}</strong>. Renew before lapse to prevent read-only mode.
                  </span>
                </div>
                <button
                  onClick={() => navigate('/uli/billing')}
                  className="rounded-lg bg-[#B4530A] px-3 py-1 text-[11px] font-bold text-white"
                >
                  Renew in ULI Billing
                </button>
              </div>
            )}

            {entitlement && entitlement.lifecycle === 'read_only_grace' && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F6D3AA] bg-[#FEF3E7] px-6 py-2.5 text-xs text-[#B4530A]">
                <div className="flex items-center gap-2 font-medium">
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>
                    <strong>Read-Only Grace Mode (Slide 5):</strong> Subscription ended. All historical data is preserved, but edits &amp; new runs are paused until renewal.
                  </span>
                </div>
                <button
                  onClick={() => navigate('/uli/billing')}
                  className="rounded-lg bg-[#1D4077] px-3 py-1 text-[11px] font-bold text-white"
                >
                  Renew Subscription
                </button>
              </div>
            )}

            {entitlement && entitlement.lifecycle === 'closed' ? (
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="max-w-md rounded-2xl border border-[#D5DCE6] bg-white p-7 text-center shadow-card">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCECEB] text-[#B3261E]">
                    <Lock className="h-6 w-6" />
                  </div>
                  <h2 className="mt-4 text-lg font-extrabold text-[#12294D]">
                    {portal.name} Access Inactive
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#5A6675]">
                    Per Slide 4 &amp; 5 architecture, products switch on only after signed payment confirmation. Your company data is safely preserved whenever you activate or renew.
                  </p>
                  <button
                    onClick={() => navigate('/uli/billing')}
                    className="mt-5 w-full rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm"
                    style={{ backgroundColor: portal.accent }}
                  >
                    Activate {portal.name} in Plans &amp; Checkout →
                  </button>
                </div>
              </div>
            ) : (
              <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
                {children}
              </main>
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 left-4 z-50 max-w-sm rounded-xl border border-[#D5DCE6] bg-white p-3.5 shadow-elevated">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div
                className={`text-xs font-bold ${
                  toast.tone === 'emerald'
                    ? 'text-[#0B7A69]'
                    : toast.tone === 'amber'
                    ? 'text-[#B4530A]'
                    : toast.tone === 'crimson'
                    ? 'text-[#B3261E]'
                    : 'text-[#1D4077]'
                }`}
              >
                {toast.title}
              </div>
              <div className="mt-0.5 text-xs text-[#5A6675]">{toast.message}</div>
            </div>
            <button onClick={dismissToast} className="text-[#5A6675] hover:text-[#12294D]">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <EventBusInspectorDrawer />
      <PitchTourOverlay />
    </div>
  );
};
