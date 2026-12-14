import React from 'react';
import { Calendar, CreditCard, Landmark } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const GiroSafeBillingPage: React.FC = () => {
  const { state } = useEcosystem();

  const settledInvoices = state.invoices.filter((i) => i.status === 'success');
  const totalPresentments =
    settledInvoices.length +
    state.invoices.filter((i) => i.status === 'failed' || i.status === 'pending_at_bank').length;

  const perDebitFee = 12;
  const giropieCostPerDebit = 7;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#12294D]">
          Month-End Debit Usage Billing (Slide 4 &amp; 14)
        </h1>
        <p className="text-xs text-[#5A6675]">
          On the 1st of every month, R1X bills sellers for debit transactions presented and GIROPie bills R1X wholesale settlement usage.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6675]">
            <Calendar className="h-4 w-4 text-[#B4530A]" />
            <span>Next Billing Run</span>
          </div>
          <div className="mt-2 text-xl font-extrabold text-[#12294D]">01 Jan 2027</div>
          <div className="mt-1 text-xs text-[#5A6675]">Consolidated monthly usage statement</div>
        </div>

        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6675]">
            <CreditCard className="h-4 w-4 text-[#1D4077]" />
            <span>R1X → Seller Debit Usage</span>
          </div>
          <div className="mt-2 text-xl font-extrabold font-mono text-[#12294D] tabular-nums">
            {formatINR(totalPresentments * perDebitFee)}
          </div>
          <div className="mt-1 text-xs text-[#5A6675]">
            {totalPresentments} NACH presentments × {formatINR(perDebitFee)} + 18% GST
          </div>
        </div>

        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5A6675]">
            <Landmark className="h-4 w-4 text-[#0B7A69]" />
            <span>GIROPie → R1X Settlement</span>
          </div>
          <div className="mt-2 text-xl font-extrabold font-mono text-[#0B7A69] tabular-nums">
            {formatINR(totalPresentments * giropieCostPerDebit)}
          </div>
          <div className="mt-1 text-xs text-[#5A6675]">
            Wholesale gateway cost ({formatINR(giropieCostPerDebit)} / txn)
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <h2 className="text-sm font-extrabold text-[#12294D] mb-3">
          Metered Debit Transactions This Cycle
        </h2>
        <div className="overflow-x-auto rounded-xl border border-[#D5DCE6]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
              <tr>
                <th className="px-4 py-2.5">Invoice</th>
                <th className="px-4 py-2.5">Buyer</th>
                <th className="px-4 py-2.5">Batch ID</th>
                <th className="px-4 py-2.5">Debit Amount</th>
                <th className="px-4 py-2.5">Platform Usage Fee</th>
                <th className="px-4 py-2.5">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5DCE6]">
              {state.invoices
                .filter((i) => i.submittedBatchId)
                .map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-3 font-mono font-bold text-[#12294D]">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-4 py-3">{inv.buyerName}</td>
                    <td className="px-4 py-3 font-mono text-[#5A6675]">{inv.submittedBatchId}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{formatINR(inv.amountInr)}</td>
                    <td className="px-4 py-3 font-mono font-bold text-[#12294D]">
                      {formatINR(perDebitFee)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={inv.status.replace(/_/g, ' ')}
                        tone={inv.status === 'success' ? 'emerald' : 'amber'}
                      />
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
