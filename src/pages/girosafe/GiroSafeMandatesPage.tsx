import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Landmark, Plus, Send } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const GiroSafeMandatesPage: React.FC = () => {
  const { state, createMandateInvite } = useEcosystem();
  const navigate = useNavigate();

  const [accountId, setAccountId] = useState(state.accounts[1]?.id || state.accounts[0]?.id);
  const [type, setType] = useState<'open' | 'invoice'>('open');
  const [limitInr, setLimitInr] = useState(250000);
  const [invoiceNo, setInvoiceNo] = useState('INV-2045');

  const handleAccountChange = (id: string) => {
    setAccountId(id);
    const acc = state.accounts.find((a) => a.id === id);
    if (acc) setLimitInr(acc.approvedCreditLimitInr);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMandateInvite({
      accountId,
      type,
      limitInr: Number(limitInr),
      invoiceNo: type === 'invoice' ? invoiceNo : undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#12294D]">
          Buyer Bank Mandates (Open &amp; Invoice UMRNs — Slide 13)
        </h1>
        <p className="text-xs text-[#5A6675]">
          <strong>Open Mandate:</strong> covers all future invoices up to the seller&apos;s credit limit.{' '}
          <strong>Invoice Mandate:</strong> covers one invoice when no open mandate exists. Buyers enter bank details &amp; OTP strictly on the bank-hosted GIROPie page.
        </p>
      </div>

      {/* Invite Buyer Mandate Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card space-y-4 text-xs"
      >
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#12294D]">
          <Send className="h-4 w-4 text-[#B4530A]" />
          <span>Invite Buyer &amp; Generate One-Time GIROPie Mandate Link</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="font-semibold text-[#12294D]">Buyer Account</label>
            <select
              value={accountId}
              onChange={(e) => handleAccountChange(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
            >
              {state.accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-[#12294D]">Mandate Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'open' | 'invoice')}
              className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
            >
              <option value="open">Open Mandate (All Invoices)</option>
              <option value="invoice">Invoice Mandate (Single Invoice)</option>
            </select>
          </div>

          <div>
            <label className="font-semibold text-[#12294D]">Max Credit Limit (₹)</label>
            <input
              type="number"
              value={limitInr}
              onChange={(e) => setLimitInr(Number(e.target.value))}
              className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono font-bold"
            />
          </div>

          {type === 'invoice' ? (
            <div>
              <label className="font-semibold text-[#12294D]">Invoice No.</label>
              <input
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono"
              />
            </div>
          ) : (
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#B4530A] px-4 py-2 font-bold text-white hover:bg-[#974406]"
              >
                <Plus className="h-3.5 w-3.5" />
                Send Mandate Link
              </button>
            </div>
          )}
        </div>

        {type === 'invoice' && (
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#B4530A] px-4 py-2 font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Send Invoice Mandate Link
            </button>
          </div>
        )}
      </form>

      {/* Mandates Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#D5DCE6] bg-white shadow-card">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
            <tr>
              <th className="px-4 py-3">Buyer</th>
              <th className="px-4 py-3">Mandate Type</th>
              <th className="px-4 py-3">Authorized Limit</th>
              <th className="px-4 py-3">UMRN / Bank</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Buyer Link Simulator</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D5DCE6]">
            {state.mandates.map((m) => (
              <tr key={m.id} className="hover:bg-[#F8FAFC]">
                <td className="px-4 py-3.5">
                  <div className="font-bold text-[#12294D] flex items-center gap-1.5">
                    <Landmark className="h-3.5 w-3.5 text-[#B4530A]" />
                    {m.buyerName}
                  </div>
                  <div className="font-mono text-[11px] text-[#5A6675]">{m.buyerPhone}</div>
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge
                    label={m.type === 'open' ? 'Open Mandate' : `Invoice (${m.invoiceNo})`}
                    tone="navy"
                    dot={false}
                  />
                </td>
                <td className="px-4 py-3.5 font-mono font-bold text-[#12294D] tabular-nums">
                  {formatINR(m.limitInr)}
                </td>
                <td className="px-4 py-3.5 font-mono text-[11px]">
                  {m.umrn ? (
                    <div>
                      <div className="font-bold text-[#0B7A69]">{m.umrn}</div>
                      <div className="text-[#5A6675]">{m.buyerBank}</div>
                    </div>
                  ) : (
                    <span className="text-[#5A6675]">Awaiting Bank Registration</span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge
                    label={m.status === 'active' ? 'Linked (UMRN)' : 'Waiting Buyer OTP'}
                    tone={m.status === 'active' ? 'emerald' : 'amber'}
                  />
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    onClick={() => navigate(`/buyer-portal/${m.oneTimeLinkToken}`)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#12294D] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#1D4077]"
                  >
                    <span>
                      {m.status === 'active' ? 'Open Buyer Controls' : 'Approve as Buyer'}
                    </span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
