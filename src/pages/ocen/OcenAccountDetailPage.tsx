import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  Landmark,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { GIROSAFE_STATUS_META } from '../../data/seedData';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const OcenAccountDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    state,
    entryMode,
    updateCreditLimit,
    queueInvoiceForCollection,
    createMandateInvite,
  } = useEcosystem();

  const account = state.accounts.find((a) => a.id === id) || state.accounts[0];
  const [limitDraft, setLimitDraft] = useState(account.approvedCreditLimitInr);
  const [tab, setTab] = useState<'invoices' | 'crisp' | 'crm' | 'ledger'>('invoices');

  const ocenEnt = state.entitlements.find((e) => e.product === 'ocen_logic');
  const readOnly = ocenEnt?.lifecycle === 'read_only_grace';

  const accountInvoices = state.invoices.filter((i) => i.accountId === account.id);
  const accountContacts = state.contacts.filter((c) => c.accountId === account.id);
  const accountDeals = state.deals.filter((d) => d.accountId === account.id);
  const accountTickets = state.tickets.filter((t) => t.accountId === account.id);
  const accountLedgers = state.ledgerEntries.filter(
    (l) => l.ledgerName.toLowerCase() === (account.tallyLedgerName || account.name).toLowerCase()
  );

  const consentCrispToOcen =
    state.consents.find((c) => c.id === 'CNS-2')?.granted ?? true;

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/ocen/accounts')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6675] hover:text-[#12294D]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Accounts
      </button>

      {/* Account 360 Header */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-6 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-[#12294D]">{account.name}</h1>
              <StatusBadge label={account.tallyGroup} tone="emerald" dot={false} />
              {account.mandateRef?.status === 'active' && (
                <StatusBadge
                  label={`UMRN: ${account.mandateRef.umrn}`}
                  tone="amber"
                />
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-[#5A6675]">
              <span>
                GSTIN: <strong className="font-mono text-[#12294D]">{account.gstin || 'Missing'}</strong>
              </span>
              <span>Phone: {account.phone}</span>
              <span>City: {account.city}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-[#EEF2F7] px-4 py-2 text-right">
              <div className="text-[11px] text-[#5A6675]">Outstanding Balance</div>
              <div className="text-lg font-extrabold font-mono text-[#12294D] tabular-nums">
                {formatINR(account.outstandingBalanceInr)}
              </div>
            </div>

            <div className="rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] px-3.5 py-2">
              <div className="text-[11px] font-semibold text-[#5A6675]">
                Seller Credit Limit (Slide 16)
              </div>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="number"
                  disabled={readOnly}
                  value={limitDraft}
                  onChange={(e) => setLimitDraft(Number(e.target.value))}
                  className="w-28 rounded-lg border border-[#D5DCE6] bg-white px-2 py-1 font-mono text-xs font-bold"
                />
                <button
                  disabled={readOnly}
                  onClick={() => updateCreditLimit(account.id, limitDraft)}
                  className="rounded-lg bg-[#0B7A69] px-2.5 py-1 text-[11px] font-bold text-white disabled:opacity-50"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Cross-Product Action Strip (Unified ULI Mode) */}
        {entryMode === 'uli' && (
          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#D5DCE6] pt-4">
            <button
              onClick={() => navigate(`/crisp/check/bsa?accountId=${account.id}`)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B62C9] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#2250A8]"
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              Check Credit via CRISP (Pre-filled)
            </button>

            {account.mandateRef?.status !== 'active' && (
              <button
                onClick={() => {
                  const { token } = createMandateInvite({
                    accountId: account.id,
                    type: 'open',
                    limitInr: account.approvedCreditLimitInr,
                  });
                  navigate(`/buyer-portal/${token}`);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B4530A] px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#974406]"
              >
                <Landmark className="h-3.5 w-3.5" />
                Send Open Mandate Invite (Up to {formatINR(account.approvedCreditLimitInr)})
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#D5DCE6]">
        {[
          { id: 'invoices', label: `Invoices & GiroSafe (${accountInvoices.length})` },
          { id: 'crisp', label: 'CRISP Credit Intelligence' },
          {
            id: 'crm',
            label: `Contacts, Deals & Tickets (${
              accountContacts.length + accountDeals.length + accountTickets.length
            })`,
          },
          { id: 'ledger', label: `Linked Tally Ledger (${accountLedgers.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`rounded-t-xl px-4 py-2.5 text-xs font-bold transition-colors ${
              tab === t.id
                ? 'bg-white border border-b-0 border-[#D5DCE6] text-[#0B7A69]'
                : 'text-[#5A6675] hover:text-[#12294D]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'invoices' && (
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#12294D]">
              Account Invoices &amp; Embedded GiroSafe Collect (Slide 6)
            </h3>
          </div>
          {accountInvoices.length === 0 ? (
            <p className="text-xs text-[#5A6675]">No invoices synced for this account yet.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#D5DCE6]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
                  <tr>
                    <th className="px-4 py-2.5">Invoice No.</th>
                    <th className="px-4 py-2.5">Amount</th>
                    <th className="px-4 py-2.5">Due Date</th>
                    <th className="px-4 py-2.5">Status (Slide 15)</th>
                    <th className="px-4 py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D5DCE6]">
                  {accountInvoices.map((inv) => {
                    const meta = GIROSAFE_STATUS_META[inv.status];
                    return (
                      <tr key={inv.id}>
                        <td className="px-4 py-3 font-mono font-bold text-[#12294D]">
                          {inv.invoiceNumber}
                          {inv.utr && (
                            <div className="text-[10px] font-normal text-[#0B7A69]">
                              UTR: {inv.utr}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold tabular-nums">
                          {formatINR(inv.amountInr)}
                        </td>
                        <td className="px-4 py-3 font-mono text-[#5A6675]">{inv.dueDate}</td>
                        <td className="px-4 py-3">
                          <StatusBadge
                            label={meta.label}
                            sublabel={meta.sublabel}
                            tone={meta.tone}
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          {(inv.status === 'scheduled' || inv.status === 'failed') &&
                          !readOnly ? (
                            <button
                              onClick={() => queueInvoiceForCollection(inv.id)}
                              className="rounded-lg bg-[#B4530A] px-3 py-1.5 text-[11px] font-bold text-white"
                            >
                              {inv.status === 'failed' ? 'Collect Again' : 'Collect'}
                            </button>
                          ) : (
                            <button
                              onClick={() => navigate('/girosafe/collections')}
                              className="text-[11px] font-semibold text-[#1D4077] hover:underline"
                            >
                              View in GiroSafe →
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'crisp' && (
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card space-y-4">
          {!consentCrispToOcen ? (
            <div className="flex items-start gap-3 rounded-xl border border-[#F6D3AA] bg-[#FEF3E7] p-4 text-xs text-[#B4530A]">
              <Lock className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <strong>Consent Revoked in ULI Consent Vault:</strong> Enable &quot;Display CRISP Credit Risk Summary on OCEN Logic&quot; in ULI Consents to view this projection.
              </div>
            </div>
          ) : account.crispSummary ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#2B62C9]" />
                  <div>
                    <h3 className="text-sm font-extrabold text-[#12294D]">
                      CRISP Credit Summary ({account.crispSummary.reportRefId})
                    </h3>
                    <p className="text-xs text-[#5A6675]">
                      Slide 17 rule: Only status and summary are shared here; raw bank statements &amp; full credit reports remain inside CRISP.
                    </p>
                  </div>
                </div>
                <StatusBadge
                  label={`${account.crispSummary.riskBand} Risk`}
                  tone={account.crispSummary.riskBand === 'Low' ? 'emerald' : 'amber'}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="rounded-xl bg-[#EEF2F7] p-3.5">
                  <div className="text-[#5A6675]">Assessment</div>
                  <div className="mt-1 font-bold text-[#12294D]">
                    {account.crispSummary.scoreLabel}
                  </div>
                </div>
                <div className="rounded-xl bg-[#EEF2F7] p-3.5">
                  <div className="text-[#5A6675]">Verified Monthly Turnover</div>
                  <div className="mt-1 font-mono font-bold text-[#12294D]">
                    {formatINR(account.crispSummary.monthlyTurnoverInr)}
                  </div>
                </div>
                <div className="rounded-xl bg-[#EEF2F7] p-3.5">
                  <div className="text-[#5A6675]">Subject Consent</div>
                  <div className="mt-1 inline-flex items-center gap-1 font-bold text-[#0B7A69]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified on {account.crispSummary.lastCheckedAt}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 space-y-3">
              <p className="text-xs text-[#5A6675]">
                No CRISP underwriting report linked to {account.name} yet.
              </p>
              <button
                onClick={() => navigate(`/crisp/check/bsa?accountId=${account.id}`)}
                className="rounded-xl bg-[#2B62C9] px-4 py-2 text-xs font-bold text-white"
              >
                Run Consent-Gated Credit Check →
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'crm' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#D5DCE6] bg-white p-4 shadow-card">
            <h4 className="text-xs font-extrabold uppercase text-[#5A6675]">Contacts</h4>
            <div className="mt-3 space-y-2.5 text-xs">
              {accountContacts.length === 0 ? (
                <p className="text-[#5A6675]">No contacts recorded.</p>
              ) : (
                accountContacts.map((c) => (
                  <div key={c.id} className="rounded-xl bg-[#F8FAFC] p-3 border border-[#D5DCE6]">
                    <div className="font-bold text-[#12294D]">{c.name}</div>
                    <div className="text-[#5A6675]">{c.designation}</div>
                    <div className="mt-1 font-mono text-[11px]">{c.phone}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#D5DCE6] bg-white p-4 shadow-card">
            <h4 className="text-xs font-extrabold uppercase text-[#5A6675]">Deals</h4>
            <div className="mt-3 space-y-2.5 text-xs">
              {accountDeals.length === 0 ? (
                <p className="text-[#5A6675]">No deals open.</p>
              ) : (
                accountDeals.map((d) => (
                  <div key={d.id} className="rounded-xl bg-[#F8FAFC] p-3 border border-[#D5DCE6]">
                    <div className="font-bold text-[#12294D]">{d.title}</div>
                    <div className="mt-1 flex justify-between">
                      <span className="font-mono font-bold text-[#0B7A69]">
                        {formatINR(d.valueInr)}
                      </span>
                      <StatusBadge label={d.stage} tone="navy" dot={false} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#D5DCE6] bg-white p-4 shadow-card">
            <h4 className="text-xs font-extrabold uppercase text-[#5A6675]">Tickets</h4>
            <div className="mt-3 space-y-2.5 text-xs">
              {accountTickets.length === 0 ? (
                <p className="text-[#5A6675]">Zero active disputes or tickets.</p>
              ) : (
                accountTickets.map((t) => (
                  <div key={t.id} className="rounded-xl bg-[#FCECEB] p-3 border border-[#F2C0BD]">
                    <div className="font-bold text-[#B3261E]">{t.subject}</div>
                    <div className="mt-1 text-[11px] text-[#5A6675]">
                      Status: {t.status} · Created {t.createdAt}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'ledger' && (
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
          <div className="overflow-x-auto rounded-xl border border-[#D5DCE6]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
                <tr>
                  <th className="px-3.5 py-2.5">Date</th>
                  <th className="px-3.5 py-2.5">Voucher</th>
                  <th className="px-3.5 py-2.5">Type</th>
                  <th className="px-3.5 py-2.5">Debit</th>
                  <th className="px-3.5 py-2.5">Credit</th>
                  <th className="px-3.5 py-2.5">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5DCE6]">
                {accountLedgers.map((l) => (
                  <tr key={l.id}>
                    <td className="px-3.5 py-2.5 font-mono">{l.date}</td>
                    <td className="px-3.5 py-2.5 font-mono font-bold text-[#12294D]">
                      {l.voucherNo}
                    </td>
                    <td className="px-3.5 py-2.5">{l.voucherType}</td>
                    <td className="px-3.5 py-2.5 font-mono tabular-nums">
                      {l.debitInr ? formatINR(l.debitInr) : '—'}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono font-bold text-[#0B7A69] tabular-nums">
                      {l.creditInr ? formatINR(l.creditInr) : '—'}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <StatusBadge
                        label={l.syncedFrom}
                        tone={l.syncedFrom === 'GiroSafe Write-back' ? 'emerald' : 'neutral'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
