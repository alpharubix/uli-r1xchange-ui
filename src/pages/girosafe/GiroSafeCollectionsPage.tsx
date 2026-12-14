import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileCode2,
  Play,
  RefreshCw,
  Send,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { GIROSAFE_STATUS_META } from '../../data/seedData';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { GiroSafeInvoiceStatus } from '../../types/ecosystem';
import { formatINR } from '../../utils/formatters';

const ALL_STATUSES: Array<{ id: 'all' | GiroSafeInvoiceStatus; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'mandate_not_active', label: 'Mandate not active' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'queued', label: 'Queued' },
  { id: 'pending_at_bank', label: 'Pending at bank' },
  { id: 'success', label: 'Success' },
  { id: 'on_hold', label: 'On hold' },
  { id: 'inquiry', label: 'Inquiry' },
  { id: 'failed', label: 'Failed' },
];

export const GiroSafeCollectionsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    state,
    queueInvoiceForCollection,
    runDailyGiroPieBatch,
    simulateSettlementResult,
  } = useEcosystem();

  const initialFilter = (searchParams.get('status') as GiroSafeInvoiceStatus) || 'all';
  const [statusFilter, setStatusFilter] = useState<'all' | GiroSafeInvoiceStatus>(initialFilter);
  const [showBatchPayload, setShowBatchPayload] = useState(false);

  const giroEnt = state.entitlements.find((e) => e.product === 'girosafe');
  const readOnly = giroEnt?.lifecycle === 'read_only_grace';

  const queuedInvoices = state.invoices.filter((i) => i.status === 'queued');
  const filtered =
    statusFilter === 'all'
      ? state.invoices
      : state.invoices.filter((i) => i.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#12294D]">
            8-State Debit Workbench &amp; Daily GIROPie Run (Slides 14 &amp; 15)
          </h1>
          <p className="text-xs text-[#5A6675]">
            Click <strong>Collect</strong> on due invoices → Build one consolidated daily file for GIROPie → Settle T+1 working day → Auto-write UTR receipts back to Tally.
          </p>
        </div>

        <button
          onClick={() => navigate('/buyer-portal/lifecare-open-250k')}
          className="rounded-xl border border-[#D5DCE6] bg-white px-3.5 py-2 text-xs font-bold text-[#12294D] hover:bg-[#EEF2F7]"
        >
          Simulate Buyer Controls (Delay/Split/Dispute) →
        </button>
      </div>

      {/* GIROPie Consolidated Daily File Runner */}
      <div className="rounded-2xl border border-[#F6D3AA] bg-[#FEF3E7] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 text-xs text-[#1B2433]">
          <div className="flex items-center gap-2 font-extrabold text-[#B4530A]">
            <Send className="h-4 w-4" />
            <span>
              Today&apos;s Consolidated GIROPie Debit File Queue: {queuedInvoices.length} record(s) (
              {formatINR(queuedInvoices.reduce((s, i) => s + i.amountInr, 0))})
            </span>
          </div>
          <p className="text-[#5A6675]">
            One file a day carries every seller&apos;s instructions (UMRN, amount, due date, invoice ref) to Bank/NACH. Result returns T+1 working day.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowBatchPayload(!showBatchPayload)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#F6D3AA] bg-white px-3 py-2 text-xs font-bold text-[#B4530A]"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            {showBatchPayload ? 'Hide Batch File' : 'Inspect Batch File'}
          </button>
          <button
            disabled={queuedInvoices.length === 0 || readOnly}
            onClick={() => {
              runDailyGiroPieBatch();
              setStatusFilter('pending_at_bank');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#B4530A] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#974406] disabled:opacity-45"
          >
            <Play className="h-3.5 w-3.5" />
            Build &amp; Present Daily Debit File ({queuedInvoices.length})
          </button>
        </div>
      </div>

      {showBatchPayload && (
        <pre className="overflow-x-auto rounded-2xl bg-[#12294D] p-4 font-mono text-[11px] text-[#E2E8F0]">
          {JSON.stringify(
            {
              giropieGateway: 'POST /v1/nach/daily-debit-file',
              date: state.simulationDate,
              multiSellerConsolidatedRecords: queuedInvoices.map((q) => ({
                sellerRegNo: state.sellerKyc.registrationNo,
                umrn: q.umrn,
                invoiceNo: q.invoiceNumber,
                amountInr: q.amountInr,
                dueDate: q.dueDate,
              })),
            },
            null,
            2
          )}
        </pre>
      )}

      {/* 8-Status Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {ALL_STATUSES.map((s) => {
          const count =
            s.id === 'all'
              ? state.invoices.length
              : state.invoices.filter((i) => i.status === s.id).length;
          return (
            <button
              key={s.id}
              onClick={() => setStatusFilter(s.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                statusFilter === s.id
                  ? 'bg-[#12294D] text-white'
                  : 'bg-white border border-[#D5DCE6] text-[#5A6675] hover:text-[#12294D]'
              }`}
            >
              {s.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Invoices Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#D5DCE6] bg-white shadow-card">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
            <tr>
              <th className="px-4 py-3">Invoice &amp; Buyer</th>
              <th className="px-4 py-3">Amount &amp; Due Date</th>
              <th className="px-4 py-3">Status (8-State FSM)</th>
              <th className="px-4 py-3">Bank / Tally Details</th>
              <th className="px-4 py-3 text-right">Workflow Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D5DCE6]">
            {filtered.map((inv) => {
              const meta = GIROSAFE_STATUS_META[inv.status];
              return (
                <tr key={inv.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3.5">
                    <div className="font-mono font-bold text-[#12294D]">{inv.invoiceNumber}</div>
                    <div className="font-semibold text-[#1B2433]">{inv.buyerName}</div>
                    {inv.umrn && (
                      <div className="font-mono text-[10px] text-[#5A6675]">UMRN: {inv.umrn}</div>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="font-mono font-bold text-[#12294D] tabular-nums">
                      {formatINR(inv.amountInr)}
                    </div>
                    <div className="font-mono text-[11px] text-[#5A6675]">Due: {inv.dueDate}</div>
                    {inv.splitChildren && (
                      <div className="mt-1 space-y-0.5 text-[10px] text-[#B4530A] font-semibold">
                        {inv.splitChildren.map((sp) => (
                          <div key={sp.id}>
                            • {sp.label}: {formatINR(sp.amountInr)} ({sp.dueDate})
                          </div>
                        ))}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    <StatusBadge label={meta.label} sublabel={meta.sublabel} tone={meta.tone} />
                  </td>

                  <td className="px-4 py-3.5 max-w-xs">
                    <div className="text-[11px] text-[#5A6675]">{inv.lastUpdatedNote}</div>
                    {inv.utr && (
                      <div className="mt-1 font-mono text-[11px] font-bold text-[#0B7A69]">
                        UTR: {inv.utr} · Tally: {inv.tallyReceiptVoucher}
                      </div>
                    )}
                    {inv.failureReason && (
                      <div className="mt-1 text-[11px] font-bold text-[#B3261E]">
                        {inv.failureReason}
                      </div>
                    )}
                    {inv.disputeReason && (
                      <div className="mt-1 text-[11px] font-bold text-[#B3261E]">
                        Dispute: {inv.disputeReason}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      {inv.status === 'mandate_not_active' && (
                        <button
                          onClick={() => navigate('/buyer-portal/lifecare-open-250k')}
                          className="rounded-lg bg-[#12294D] px-2.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          Buyer Mandate OTP →
                        </button>
                      )}

                      {inv.status === 'scheduled' && !readOnly && (
                        <button
                          onClick={() => queueInvoiceForCollection(inv.id)}
                          className="rounded-lg bg-[#B4530A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#974406]"
                        >
                          Collect
                        </button>
                      )}

                      {inv.status === 'failed' && !readOnly && (
                        <button
                          onClick={() => queueInvoiceForCollection(inv.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#B3261E] px-3 py-1.5 text-[11px] font-bold text-white"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Collect Again
                        </button>
                      )}

                      {(inv.status === 'pending_at_bank' || inv.status === 'inquiry') && (
                        <>
                          <button
                            onClick={() => simulateSettlementResult(inv.id, 'success')}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0B7A69] px-2.5 py-1.5 text-[11px] font-bold text-white"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            T+1 Success (UTR)
                          </button>
                          <button
                            onClick={() => simulateSettlementResult(inv.id, 'failed')}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#F2C0BD] bg-[#FCECEB] px-2.5 py-1.5 text-[11px] font-bold text-[#B3261E]"
                          >
                            <AlertTriangle className="h-3 w-3" />
                            Fail
                          </button>
                          {inv.status === 'pending_at_bank' && (
                            <button
                              onClick={() => simulateSettlementResult(inv.id, 'inquiry')}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#F6D3AA] bg-[#FEF3E7] px-2.5 py-1.5 text-[11px] font-bold text-[#B4530A]"
                            >
                              <Clock className="h-3 w-3" />
                              48h Inquiry
                            </button>
                          )}
                        </>
                      )}

                      {inv.status === 'on_hold' && (
                        <button
                          onClick={() => navigate('/ocen/tickets')}
                          className="rounded-lg border border-[#D5DCE6] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#12294D]"
                        >
                          Resolve Ticket →
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
