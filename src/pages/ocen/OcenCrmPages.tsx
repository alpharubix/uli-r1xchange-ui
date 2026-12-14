import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Plus, Ticket, Users } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const OcenContactsPage: React.FC = () => {
  const { state } = useEcosystem();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#12294D]">Contacts</h1>
        <p className="text-xs text-[#5A6675]">
          Authorized buyer finance &amp; proprietor contacts attached to each Account (used for CRISP OTP &amp; GiroSafe mandate links).
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#D5DCE6] bg-white shadow-card">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
            <tr>
              <th className="px-4 py-3">Contact Name</th>
              <th className="px-4 py-3">Account</th>
              <th className="px-4 py-3">Designation</th>
              <th className="px-4 py-3">Phone &amp; Email</th>
              <th className="px-4 py-3">Mandate Signatory</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D5DCE6]">
            {state.contacts.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3.5 font-bold text-[#12294D] flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 text-[#0B7A69]" />
                  {c.name}
                </td>
                <td className="px-4 py-3.5 font-semibold text-[#12294D]">{c.accountName}</td>
                <td className="px-4 py-3.5 text-[#5A6675]">{c.designation}</td>
                <td className="px-4 py-3.5 font-mono text-[11px]">
                  {c.phone} · {c.email}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge
                    label={c.isPrimaryMandateContact ? 'Primary OTP Contact' : 'Secondary'}
                    tone={c.isPrimaryMandateContact ? 'emerald' : 'neutral'}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const OcenDealsPage: React.FC = () => {
  const { state, advanceDealStage, addDeal } = useEcosystem();
  const [title, setTitle] = useState('');
  const [valueInr, setValueInr] = useState(125000);
  const [accountId, setAccountId] = useState(state.accounts[0]?.id || 'ACC-1');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const acc = state.accounts.find((a) => a.id === accountId)!;
    addDeal({
      accountId,
      accountName: acc.name,
      title: title.trim(),
      valueInr: Number(valueInr),
      stage: 'Qualification',
      owner: state.company.contactName,
      expectedClose: '2026-12-28',
    });
    setTitle('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#12294D]">Deals Pipeline</h1>
        <p className="text-xs text-[#5A6675]">
          B2B sales orders linked to customer credit limits and invoiced in Tally.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#D5DCE6] bg-white p-4 shadow-card text-xs"
      >
        <div className="flex-1 min-w-[180px]">
          <label className="font-semibold text-[#12294D]">Account</label>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
          >
            {state.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-[1.5] min-w-[200px]">
          <label className="font-semibold text-[#12294D]">Deal Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Q1 Antibiotic Restock Order"
            className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
          />
        </div>
        <div className="w-36">
          <label className="font-semibold text-[#12294D]">Value (₹)</label>
          <input
            type="number"
            value={valueInr}
            onChange={(e) => setValueInr(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B7A69] px-4 py-2 font-bold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Deal
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.deals.map((d) => (
          <div
            key={d.id}
            className="rounded-2xl border border-[#D5DCE6] bg-white p-4 shadow-card flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <StatusBadge
                  label={d.stage}
                  tone={
                    d.stage === 'Invoiced'
                      ? 'emerald'
                      : d.stage === 'Credit Review'
                      ? 'amber'
                      : 'navy'
                  }
                />
                <span className="font-mono text-[11px] text-[#5A6675]">{d.expectedClose}</span>
              </div>
              <h3 className="mt-2.5 text-sm font-bold text-[#12294D]">{d.title}</h3>
              <p className="text-xs text-[#5A6675]">{d.accountName}</p>
              <div className="mt-3 text-lg font-extrabold font-mono text-[#0B7A69]">
                {formatINR(d.valueInr)}
              </div>
            </div>
            {d.stage !== 'Invoiced' && (
              <button
                onClick={() => advanceDealStage(d.id)}
                className="mt-4 inline-flex items-center justify-center gap-1 rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] py-2 text-xs font-bold text-[#12294D] hover:bg-[#EEF2F7]"
              >
                Advance Stage
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export const OcenTicketsPage: React.FC = () => {
  const { state, resolveTicket } = useEcosystem();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#12294D]">Tickets &amp; Invoice Disputes</h1>
        <p className="text-xs text-[#5A6675]">
          Buyer disputes raised in GiroSafe automatically open linked support tickets in OCEN Logic.
        </p>
      </div>

      <div className="space-y-3">
        {state.tickets.map((t) => (
          <div
            key={t.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#D5DCE6] bg-white p-4 shadow-card text-xs"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Ticket className="h-4 w-4 text-[#B3261E]" />
                <span className="font-mono font-bold text-[#12294D]">{t.id}</span>
                <StatusBadge
                  label={t.status}
                  tone={
                    t.status === 'Resolved'
                      ? 'emerald'
                      : t.status === 'Open'
                      ? 'crimson'
                      : 'amber'
                  }
                />
                {t.linkedInvoiceNo && (
                  <StatusBadge label={`Invoice: ${t.linkedInvoiceNo}`} tone="navy" dot={false} />
                )}
              </div>
              <div className="text-sm font-bold text-[#12294D]">{t.subject}</div>
              <div className="text-[#5A6675]">
                Account: <strong>{t.accountName}</strong> · Created {t.createdAt}
              </div>
            </div>

            {t.status !== 'Resolved' && (
              <button
                onClick={() => resolveTicket(t.id)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#0B7A69] px-3.5 py-2 font-bold text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Mark Resolved
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
