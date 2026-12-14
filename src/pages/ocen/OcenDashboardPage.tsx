import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  FileSpreadsheet,
  IndianRupee,
  Landmark,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { KpiCard } from '../../components/shared/KpiCard';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR, formatINRCompact } from '../../utils/formatters';

export const OcenDashboardPage: React.FC = () => {
  const { state, entryMode } = useEcosystem();
  const navigate = useNavigate();

  const totalDebtors = state.accounts.reduce((s, a) => s + a.outstandingBalanceInr, 0);
  const totalLimits = state.accounts.reduce((s, a) => s + a.approvedCreditLimitInr, 0);
  const linkedMandates = state.accounts.filter((a) => a.mandateRef?.status === 'active').length;
  const unresolvedReview = state.tallyCandidates.filter((c) => !c.resolved).length;
  const openTickets = state.tickets.filter((t) => t.status !== 'Resolved').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#12294D]">
            OCEN Logic ERP — Executive Overview
          </h1>
          <p className="text-xs text-[#5A6675]">
            Connected to Tally company <strong>{state.tallyCompanyName}</strong> · Last synced{' '}
            <span className="font-mono">{state.tallyLastSyncedAt}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('/ocen/ledger')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B7A69] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#096456]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Sync Tally Ledger
          </button>
          <button
            onClick={() => navigate('/ocen/accounts')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5DCE6] bg-white px-4 py-2 text-xs font-bold text-[#12294D] hover:bg-[#EEF2F7]"
          >
            <Building2 className="h-3.5 w-3.5" />
            Manage Accounts
          </button>
        </div>
      </div>

      {unresolvedReview > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F6D3AA] bg-[#FEF3E7] px-4 py-3 text-xs text-[#B4530A]">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              <strong>{unresolvedReview} uncertain Tally ledger match</strong> requires review (missing GSTIN, similar name) to avoid duplicate accounts.
            </span>
          </div>
          <button
            onClick={() => navigate('/ocen/ledger')}
            className="rounded-lg bg-[#B4530A] px-3 py-1.5 text-[11px] font-bold text-white"
          >
            Resolve in Review Queue →
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Sundry Debtors Due"
          value={formatINRCompact(totalDebtors)}
          subtext={`Across ${state.accounts.length} active customer accounts`}
          accentColor="#0B7A69"
          icon={<IndianRupee className="h-4 w-4" />}
          onClick={() => navigate('/ocen/accounts')}
        />
        <KpiCard
          label="Approved Credit Limits"
          value={formatINRCompact(totalLimits)}
          subtext="Seller-governed using CRISP checks"
          accentColor="#2B62C9"
          icon={<ShieldCheck className="h-4 w-4" />}
        />
        <KpiCard
          label="GiroSafe Mandates"
          value={`${linkedMandates} / ${state.accounts.length} Linked`}
          subtext="Active bank UMRNs for due-date collection"
          accentColor="#B4530A"
          icon={<Landmark className="h-4 w-4" />}
        />
        <KpiCard
          label="Open Support / Disputes"
          value={`${openTickets} Tickets`}
          subtext="Synced with GiroSafe Hold disputes"
          accentColor="#B3261E"
          icon={<Ticket className="h-4 w-4" />}
          onClick={() => navigate('/ocen/tickets')}
        />
      </div>

      {/* Customer Portfolio Table */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-extrabold text-[#12294D]">
              Key Retailer &amp; Reseller Accounts
            </h2>
            <p className="text-xs text-[#5A6675]">
              {entryMode === 'uli'
                ? 'Unified ULI Mode: CRISP risk summaries and GiroSafe UMRN status appear directly inside OCEN Logic (Slide 6).'
                : 'Standalone OCENLogic.com Mode: Showing core ERP columns only.'}
            </p>
          </div>
          <button
            onClick={() => navigate('/ocen/accounts')}
            className="text-xs font-bold text-[#0B7A69] hover:underline"
          >
            View All Accounts →
          </button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#D5DCE6]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
              <tr>
                <th className="px-4 py-2.5">Account &amp; GSTIN</th>
                <th className="px-4 py-2.5">Outstanding</th>
                <th className="px-4 py-2.5">Credit Limit</th>
                {entryMode === 'uli' && <th className="px-4 py-2.5">CRISP Credit</th>}
                {entryMode === 'uli' && <th className="px-4 py-2.5">GiroSafe Mandate</th>}
                <th className="px-4 py-2.5 text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5DCE6]">
              {state.accounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#12294D]">{acc.name}</div>
                    <div className="font-mono text-[11px] text-[#5A6675]">
                      {acc.gstin || 'No GSTIN'} · {acc.city}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-[#12294D] tabular-nums">
                    {formatINR(acc.outstandingBalanceInr)}
                  </td>
                  <td className="px-4 py-3 font-mono text-[#5A6675] tabular-nums">
                    {formatINR(acc.approvedCreditLimitInr)}
                  </td>
                  {entryMode === 'uli' && (
                    <td className="px-4 py-3">
                      {acc.crispSummary ? (
                        <StatusBadge
                          label={`${acc.crispSummary.riskBand} Risk`}
                          sublabel={acc.crispSummary.service.toUpperCase()}
                          tone={
                            acc.crispSummary.riskBand === 'Low'
                              ? 'emerald'
                              : acc.crispSummary.riskBand === 'Moderate'
                              ? 'amber'
                              : 'crimson'
                          }
                        />
                      ) : (
                        <StatusBadge label="Not Checked" tone="neutral" />
                      )}
                    </td>
                  )}
                  {entryMode === 'uli' && (
                    <td className="px-4 py-3">
                      {acc.mandateRef?.status === 'active' ? (
                        <StatusBadge
                          label="Linked"
                          sublabel={acc.mandateRef.umrn}
                          tone="emerald"
                        />
                      ) : acc.mandateRef?.status === 'pending' ? (
                        <StatusBadge label="Pending OTP" tone="amber" />
                      ) : (
                        <StatusBadge label="No Mandate" tone="neutral" />
                      )}
                    </td>
                  )}
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => navigate(`/ocen/accounts/${acc.id}`)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#E6F4F1] px-2.5 py-1.5 text-[11px] font-bold text-[#0B7A69] hover:bg-[#d3ebe6]"
                    >
                      360° View
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
