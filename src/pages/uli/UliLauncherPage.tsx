import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CreditCard,
  ExternalLink,
  FileCheck2,
  IndianRupee,
  Landmark,
  Lock,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINRCompact } from '../../utils/formatters';
import uliIcon from '../../assets/ULI_icon.svg';

export const UliLauncherPage: React.FC = () => {
  const { state, setTourOpen, setTourStep } = useEcosystem();
  const navigate = useNavigate();

  const totalReceivables = state.accounts.reduce((s, a) => s + a.outstandingBalanceInr, 0);
  const collectedTotal = state.invoices
    .filter((i) => i.status === 'success')
    .reduce((s, i) => s + i.amountInr, 0);
  const activeMandates = state.mandates.filter((m) => m.status === 'active').length;

  const productMeta = {
    ocen_logic: {
      accent: '#0B7A69',
      route: '/ocen/dashboard',
      externalUrl: 'https://ocen-logic-ui.vercel.app/',
      icon: <Building2 className="h-5 w-5" />,
      tagline: 'ERP synced from Tally Ledger · Accounts, Contacts, Deals, Tickets, Ledger',
      billingLabel: 'Subscription Model — stays active while plan is paid',
      liveStat: `${state.accounts.length} Customer Accounts · ${
        state.tallyCandidates.filter((c) => !c.resolved).length
      } Review Item`,
    },
    crisp: {
      accent: '#2B62C9',
      route: '/crisp/dashboard',
      externalUrl: 'https://checkcrisp.com',
      icon: <FileCheck2 className="h-5 w-5" />,
      tagline: 'Credit Underwriting · BSA, GST, ITR, CIBIL & KYC with Subject Consent',
      billingLabel: 'Per-Report Credit Model — each check uses 1 ULI report credit',
      liveStat: `${state.crispReports.length} Reports Generated · ${
        state.entitlements.find((e) => e.product === 'crisp')?.reportCredits || 0
      } Credits Left`,
    },
    girosafe: {
      accent: '#B4530A',
      route: '/girosafe/dashboard',
      icon: <Landmark className="h-5 w-5" />,
      tagline: 'NACH Mandate & Daily Invoice Collection via GIROPie Server',
      billingLabel: 'Monthly Usage Model — plan activation + billed on 1st of month',
      liveStat: `${activeMandates} Active UMRNs · ${state.invoices.length} Tracked Invoices`,
    },
  };

  return (
    <div className="space-y-6">
      {/* Executive Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#12294D] via-[#1D4077] to-[#245196] p-6 text-white shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#93C5FD]">
              <img src={uliIcon} alt="ULI Logo" className="h-4 w-4 rounded" />
              <span>ULI Control Plane · {state.company.gstin}</span>
            </div>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight">
              {state.company.name}
            </h1>
            <p className="mt-1 text-xs text-white/80 max-w-2xl">
              Single identity, consolidated GST billing, consent governance, and instant launch across OCEN Logic, CRISP, and GiroSafe—without storing raw ledgers, credit reports, or bank details in ULI.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => {
                setTourStep(0);
                setTourOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#34D399] px-4 py-2.5 text-xs font-extrabold text-[#0E1E3A] shadow-sm hover:bg-[#2EC28B]"
            >
              <Sparkles className="h-4 w-4" />
              Launch 8-Step Pitch Tour
            </button>
            <button
              onClick={() => navigate('/uli/billing')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <CreditCard className="h-4 w-4" />
              Manage Plans &amp; Credits
            </button>
          </div>
        </div>
      </div>

      {/* Ecosystem KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Tally Sundry Debtors"
          value={formatINRCompact(totalReceivables)}
          subtext={`${state.accounts.length} synced & deduplicated accounts`}
          accentColor="#0B7A69"
          icon={<Building2 className="h-4 w-4" />}
          onClick={() => navigate('/ocen/accounts')}
        />
        <KpiCard
          label="CRISP Reports & Credits"
          value={`${state.crispReports.length} Reports`}
          subtext={`${
            state.entitlements.find((e) => e.product === 'crisp')?.reportCredits || 0
          } paid credits available in ULI`}
          accentColor="#2B62C9"
          icon={<FileCheck2 className="h-4 w-4" />}
          onClick={() => navigate('/crisp/dashboard')}
        />
        <KpiCard
          label="Active Bank Mandates"
          value={`${activeMandates} UMRNs`}
          subtext="Registered via GIROPie → Bank/NACH"
          accentColor="#B4530A"
          icon={<Landmark className="h-4 w-4" />}
          onClick={() => navigate('/girosafe/mandates')}
        />
        <KpiCard
          label="Collected via GiroSafe"
          value={formatINRCompact(collectedTotal)}
          subtext="UTR settled & auto-posted to Tally"
          accentColor="#1D4077"
          icon={<IndianRupee className="h-4 w-4" />}
          onClick={() => navigate('/girosafe/collections')}
        />
      </div>

      {/* Product Launcher Cards */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-[#12294D]">
              Connected Products (No Second Login)
            </h2>
            <p className="text-xs text-[#5A6675]">
              Active products open immediately with your ULI SSO session; inactive products route to GST checkout.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {state.entitlements.map((ent) => {
            const meta = productMeta[ent.product];
            const isOpen = ent.lifecycle === 'active' || ent.lifecycle === 'expiring_soon';
            return (
              <div
                key={ent.product}
                className="flex flex-col justify-between rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm"
                        style={{ backgroundColor: meta.accent }}
                      >
                        {meta.icon}
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-[#12294D]">{ent.name}</h3>
                        <div className="text-[11px] font-mono text-[#5A6675]">{ent.domain}</div>
                      </div>
                    </div>
                    <StatusBadge
                      label={
                        ent.lifecycle === 'active'
                          ? 'Active'
                          : ent.lifecycle === 'expiring_soon'
                          ? 'Expiring'
                          : ent.lifecycle === 'read_only_grace'
                          ? 'Read-Only'
                          : 'Inactive'
                      }
                      tone={
                        ent.lifecycle === 'active'
                          ? 'emerald'
                          : ent.lifecycle === 'closed'
                          ? 'neutral'
                          : 'amber'
                      }
                    />
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#5A6675]">{meta.tagline}</p>

                  <div className="mt-4 space-y-2 rounded-xl bg-[#EEF2F7]/70 p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#5A6675]">Plan / Credits</span>
                      <span className="font-bold text-[#12294D]">
                        {ent.product === 'crisp'
                          ? `${ent.reportCredits || 0} Credits`
                          : ent.planName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5A6675]">Live Status</span>
                      <span className="font-medium text-[#1B2433]">{meta.liveStat}</span>
                    </div>
                    <div className="border-t border-[#D5DCE6] pt-1.5 text-[11px] text-[#5A6675]">
                      {meta.billingLabel}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex gap-2">
                  {isOpen || ent.lifecycle === 'read_only_grace' ? (
                    'externalUrl' in meta && meta.externalUrl ? (
                      <>
                        <a
                          href={meta.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95"
                          style={{ backgroundColor: meta.accent }}
                        >
                          <span>Open {ent.name}</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          onClick={() => navigate(meta.route)}
                          className="inline-flex items-center justify-center rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] px-3 py-2.5 text-xs font-semibold text-[#12294D] hover:bg-[#EEF2F7]"
                        >
                          In-App
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => navigate(meta.route)}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95"
                        style={{ backgroundColor: meta.accent }}
                      >
                        <span>Open {ent.name}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )
                  ) : (
                    <button
                      onClick={() => navigate('/uli/billing')}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#12294D] hover:bg-[#EEF2F7]"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Switch On in Checkout</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Slide 16 Flywheel Visual Strip */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#12294D]">
              The Closed-Loop Distributor Flywheel (Slide 16)
            </h3>
            <p className="text-xs text-[#5A6675]">
              Click any stage below to jump directly into that live workflow in the prototype.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4F1] px-2.5 py-1 text-[11px] font-semibold text-[#0B7A69]">
            <RefreshCw className="h-3 w-3" />
            Data compounds after every debit
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-2.5">
          {[
            {
              step: '1. ULI',
              title: 'Sign up & Activate',
              desc: 'One bill & GST profile',
              color: '#1D4077',
              to: '/uli/billing',
            },
            {
              step: '2. OCEN Logic',
              title: 'Sync Tally Ledger',
              desc: 'Retailers & dues appear',
              color: '#0B7A69',
              to: '/ocen/ledger',
            },
            {
              step: '3. CRISP',
              title: 'Check Credit w/ OTP',
              desc: 'Inform seller credit limit',
              color: '#2B62C9',
              to: '/ocen/accounts/ACC-1',
            },
            {
              step: '4. GiroSafe',
              title: 'UMRN Mandate & Collect',
              desc: 'Daily GIROPie NACH run',
              color: '#B4530A',
              to: '/girosafe/collections',
            },
            {
              step: '5. Loop Back',
              title: 'UTR → Tally & CRISP',
              desc: 'Receipts close & score grows',
              color: '#12294D',
              to: '/uli/consents',
            },
          ].map((node) => (
            <button
              key={node.step}
              onClick={() => navigate(node.to)}
              className="rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] p-3 text-left hover:border-[#1D4077] hover:bg-white transition-all"
            >
              <div className="text-[11px] font-extrabold" style={{ color: node.color }}>
                {node.step}
              </div>
              <div className="mt-0.5 text-xs font-bold text-[#12294D]">{node.title}</div>
              <div className="mt-0.5 text-[11px] text-[#5A6675]">{node.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
