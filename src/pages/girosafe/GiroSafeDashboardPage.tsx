import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  Landmark,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { GIROSAFE_STATUS_META } from '../../data/seedData';
import { KpiCard } from '../../components/shared/KpiCard';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { GiroSafeInvoiceStatus } from '../../types/ecosystem';
import { formatINRCompact } from '../../utils/formatters';

export const GiroSafeDashboardPage: React.FC = () => {
  const { state } = useEcosystem();
  const navigate = useNavigate();

  const statuses: GiroSafeInvoiceStatus[] = [
    'mandate_not_active',
    'scheduled',
    'queued',
    'pending_at_bank',
    'success',
    'on_hold',
    'inquiry',
    'failed',
  ];

  const collected = state.invoices
    .filter((i) => i.status === 'success')
    .reduce((s, i) => s + i.amountInr, 0);
  const scheduledAmt = state.invoices
    .filter((i) => i.status === 'scheduled' || i.status === 'queued')
    .reduce((s, i) => s + i.amountInr, 0);
  const activeMandates = state.mandates.filter((m) => m.status === 'active').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-extrabold text-[#12294D]">
              GiroSafe — NACH Invoice Collection Hub
            </h1>
            <StatusBadge
              label={
                state.sellerKyc.status === 'verified'
                  ? `GIROPie Reg: ${state.sellerKyc.registrationNo}`
                  : 'Seller KYC Needed'
              }
              tone={state.sellerKyc.status === 'verified' ? 'emerald' : 'amber'}
            />
          </div>
          <p className="text-xs text-[#5A6675]">
            Collects invoice payments via bank mandates (NACH). GiroSafe communicates strictly with the GIROPie server—funds move buyer bank → seller bank directly (Slides 3, 13–15).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('/girosafe/mandates')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5DCE6] bg-white px-4 py-2 text-xs font-bold text-[#12294D] hover:bg-[#EEF2F7]"
          >
            <Landmark className="h-3.5 w-3.5 text-[#B4530A]" />
            Manage Mandates
          </button>
          <button
            onClick={() => navigate('/girosafe/collections')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B4530A] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#974406]"
          >
            <Send className="h-3.5 w-3.5" />
            Open 8-State Workbench →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Seller KYC & Account"
          value={state.sellerKyc.status === 'verified' ? 'Active' : 'Pending'}
          subtext={state.sellerKyc.settlementBank}
          accentColor="#0B7A69"
          icon={<ShieldCheck className="h-4 w-4" />}
          onClick={() => navigate('/girosafe/kyc')}
        />
        <KpiCard
          label="Active Buyer UMRNs"
          value={`${activeMandates} Mandates`}
          subtext={`${state.mandates.filter((m) => m.status === 'pending_buyer_otp').length} awaiting buyer OTP`}
          accentColor="#B4530A"
          icon={<Landmark className="h-4 w-4" />}
          onClick={() => navigate('/girosafe/mandates')}
        />
        <KpiCard
          label="Scheduled / Queued"
          value={formatINRCompact(scheduledAmt)}
          subtext="Ready for daily GIROPie file"
          accentColor="#1D4077"
          icon={<IndianRupee className="h-4 w-4" />}
          onClick={() => navigate('/girosafe/collections')}
        />
        <KpiCard
          label="Settled (UTR + Tally)"
          value={formatINRCompact(collected)}
          subtext="Auto-receipts written to Tally"
          accentColor="#0B7A69"
          icon={<CheckCircle2 className="h-4 w-4" />}
          onClick={() => navigate('/girosafe/collections')}
        />
      </div>

      {/* 8-State Matrix (Slide 15) */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-extrabold text-[#12294D]">
              Every Invoice in One of Eight Clear Statuses (Slide 15)
            </h2>
            <p className="text-xs text-[#5A6675]">
              Click any status tile to filter and act on those invoices in the Collection Workbench.
            </p>
          </div>
          <button
            onClick={() => navigate('/buyer-portal/lifecare-open-250k')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4077] hover:underline"
          >
            Open Buyer Bank Simulator <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {statuses.map((st) => {
            const meta = GIROSAFE_STATUS_META[st];
            const items = state.invoices.filter((i) => i.status === st);
            const sum = items.reduce((s, i) => s + i.amountInr, 0);
            return (
              <button
                key={st}
                onClick={() => navigate(`/girosafe/collections?status=${st}`)}
                className="rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] p-3.5 text-left hover:border-[#B4530A] hover:bg-white transition-all"
              >
                <div className="flex items-center justify-between">
                  <StatusBadge label={meta.label} tone={meta.tone} />
                  <span className="font-mono text-xs font-extrabold text-[#12294D]">
                    {items.length}
                  </span>
                </div>
                <div className="mt-2 text-[11px] text-[#5A6675]">{meta.sublabel}</div>
                <div className="mt-1 font-mono text-sm font-extrabold text-[#12294D] tabular-nums">
                  {formatINRCompact(sum)}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
