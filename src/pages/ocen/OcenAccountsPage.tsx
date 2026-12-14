import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const OcenAccountsPage: React.FC = () => {
  const {
    state,
    entryMode,
    createAccount,
    bulkImportAccounts,
    queueInvoiceForCollection,
  } = useEcosystem();
  const navigate = useNavigate();

  const ocenEnt = state.entitlements.find((e) => e.product === 'ocen_logic');
  const readOnly = ocenEnt?.lifecycle === 'read_only_grace';

  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  // Create form state
  const [name, setName] = useState('');
  const [gstin, setGstin] = useState('');
  const [phone, setPhone] = useState('+91 98200 ');
  const [email, setEmail] = useState('');
  const [city] = useState('Pune, MH');
  const [balance, setBalance] = useState(45000);
  const [limit, setLimit] = useState(150000);
  const [formError, setFormError] = useState<string | null>(null);

  // Bulk import simulated rows (Slide 7: check each row, return errors to fix)
  const [csvRows, setCsvRows] = useState([
    {
      name: 'Kaveri Medicos',
      gstin: '27AABCK1120M1Z4',
      phone: '+91 98111 22334',
      email: 'kaveri@medicos.in',
      balanceInr: 58000,
      error: '',
    },
    {
      name: 'Narmada Pharmacy',
      gstin: 'INVALID-GST',
      phone: '+91 98111 55667',
      email: 'accounts@narmadapharma.in',
      balanceInr: 72000,
      error: 'GSTIN must be 15 characters',
    },
  ]);

  const filtered = state.accounts.filter(
    (a) =>
      a.name.toLowerCase().includes(query.toLowerCase()) ||
      (a.gstin || '').toLowerCase().includes(query.toLowerCase()) ||
      a.city.toLowerCase().includes(query.toLowerCase())
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Account name is required.');
      return;
    }
    const res = createAccount({
      name,
      gstin,
      phone,
      email: email || 'billing@customer.in',
      city,
      outstandingBalanceInr: Number(balance),
      approvedCreditLimitInr: Number(limit),
    });
    if (!res.ok) {
      setFormError(res.error || 'Duplicate account detected.');
      return;
    }
    setFormError(null);
    setCreateOpen(false);
    setName('');
    setGstin('');
  };

  const fixInvalidCsvRow = (idx: number) => {
    setCsvRows((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, gstin: '27AABCN9920L1Z1', error: '' } : r))
    );
  };

  const commitCsvImport = () => {
    if (csvRows.some((r) => r.error)) return;
    bulkImportAccounts(csvRows);
    setImportOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#12294D]">Customer Accounts</h1>
          <p className="text-xs text-[#5A6675]">
            Three ways to add customers (Slide 7): Tally Ledger Sync, Bulk CSV/Excel Import, or Create Account with duplicate protection.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('/ocen/ledger')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5DCE6] bg-white px-3.5 py-2 text-xs font-bold text-[#0B7A69] hover:bg-[#E6F4F1]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            1. Sync Ledger
          </button>
          <button
            disabled={readOnly}
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5DCE6] bg-white px-3.5 py-2 text-xs font-bold text-[#12294D] hover:bg-[#EEF2F7] disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            2. Bulk Import
          </button>
          <button
            disabled={readOnly}
            onClick={() => {
              setFormError(null);
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B7A69] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#096456] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            3. Create Account
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#5A6675]" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by business name, GSTIN, or city..."
          className="w-full rounded-xl border border-[#D5DCE6] bg-white pl-10 pr-4 py-2 text-xs focus:border-[#0B7A69] focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#D5DCE6] bg-white shadow-card">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
            <tr>
              <th className="px-4 py-3">Customer Account</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Outstanding</th>
              <th className="px-4 py-3">Credit Limit</th>
              {entryMode === 'uli' && <th className="px-4 py-3">CRISP Credit</th>}
              {entryMode === 'uli' && <th className="px-4 py-3">GiroSafe Collect</th>}
              <th className="px-4 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D5DCE6]">
            {filtered.map((acc) => {
              const dueScheduledInv = state.invoices.find(
                (i) => i.accountId === acc.id && i.status === 'scheduled'
              );
              return (
                <tr key={acc.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3.5">
                    <div className="font-bold text-[#12294D]">{acc.name}</div>
                    <div className="font-mono text-[11px] text-[#5A6675]">
                      {acc.gstin || 'No GSTIN'} · {acc.phone}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge label={acc.tallyGroup} tone="neutral" dot={false} />
                  </td>
                  <td className="px-4 py-3.5 font-mono font-bold text-[#12294D] tabular-nums">
                    {formatINR(acc.outstandingBalanceInr)}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[#5A6675] tabular-nums">
                    {formatINR(acc.approvedCreditLimitInr)}
                  </td>
                  {entryMode === 'uli' && (
                    <td className="px-4 py-3.5">
                      {acc.crispSummary ? (
                        <StatusBadge
                          label={acc.crispSummary.riskBand}
                          sublabel={acc.crispSummary.reportRefId}
                          tone={acc.crispSummary.riskBand === 'Low' ? 'emerald' : 'amber'}
                        />
                      ) : (
                        <button
                          onClick={() => navigate(`/crisp/check/bsa?accountId=${acc.id}`)}
                          className="text-[11px] font-bold text-[#2B62C9] hover:underline"
                        >
                          + Check Credit
                        </button>
                      )}
                    </td>
                  )}
                  {entryMode === 'uli' && (
                    <td className="px-4 py-3.5">
                      {dueScheduledInv && !readOnly ? (
                        <button
                          onClick={() => queueInvoiceForCollection(dueScheduledInv.id)}
                          className="rounded-lg bg-[#B4530A] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#974406]"
                        >
                          Collect {dueScheduledInv.invoiceNumber}
                        </button>
                      ) : acc.mandateRef?.status === 'active' ? (
                        <StatusBadge label="Mandate Ready" tone="emerald" />
                      ) : (
                        <button
                          onClick={() => navigate('/girosafe/mandates')}
                          className="text-[11px] font-semibold text-[#B4530A] hover:underline"
                        >
                          Setup Mandate
                        </button>
                      )}
                    </td>
                  )}
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => navigate(`/ocen/accounts/${acc.id}`)}
                      className="rounded-lg border border-[#D5DCE6] px-3 py-1.5 text-[11px] font-bold text-[#12294D] hover:bg-[#EEF2F7]"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create Account Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12294D]/45 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-[#D5DCE6] bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#12294D]">
                Create Customer Account (Duplicate-Checked)
              </h3>
              <button onClick={() => setCreateOpen(false)}>
                <X className="h-4 w-4 text-[#5A6675]" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#5A6675]">
              Automatically checks GSTIN and business name against existing Tally &amp; imported records (Slide 7).
            </p>

            {formError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#F2C0BD] bg-[#FCECEB] p-3 text-xs font-semibold text-[#B3261E]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#12294D]">Business Name *</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sanjeevini Medicals"
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#12294D]">GSTIN</label>
                  <input
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    placeholder="27AAFCS4411D1Z2"
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#12294D]">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#12294D]">Email</label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="accounts@retailer.in"
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#12294D]">Opening Balance (₹)</label>
                  <input
                    type="number"
                    value={balance}
                    onChange={(e) => setBalance(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#12294D]">Credit Limit (₹)</label>
                  <input
                    type="number"
                    value={limit}
                    onChange={(e) => setLimit(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-[#D5DCE6] px-4 py-2 font-semibold text-[#5A6675]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0B7A69] px-4 py-2 font-bold text-white"
                >
                  Validate &amp; Save Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Modal (Slide 7) */}
      {importOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12294D]/45 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-[#D5DCE6] bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#12294D]">
                Bulk Import Customers (Excel / CSV Row Validation)
              </h3>
              <button onClick={() => setImportOpen(false)}>
                <X className="h-4 w-4 text-[#5A6675]" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#5A6675]">
              Simulates uploaded sheet `retailer_master_dec2026.xlsx`: OCEN Logic checks each row and highlights validation errors to fix before import (Slide 7).
            </p>

            <div className="mt-4 overflow-hidden rounded-xl border border-[#D5DCE6]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
                  <tr>
                    <th className="px-3 py-2">Customer Name</th>
                    <th className="px-3 py-2">GSTIN</th>
                    <th className="px-3 py-2">Balance</th>
                    <th className="px-3 py-2">Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D5DCE6]">
                  {csvRows.map((row, idx) => (
                    <tr key={row.name}>
                      <td className="px-3 py-2.5 font-bold text-[#12294D]">{row.name}</td>
                      <td className="px-3 py-2.5 font-mono">{row.gstin}</td>
                      <td className="px-3 py-2.5 font-mono">{formatINR(row.balanceInr)}</td>
                      <td className="px-3 py-2.5">
                        {row.error ? (
                          <div className="flex items-center gap-2">
                            <span className="text-[#B3261E] font-semibold">{row.error}</span>
                            <button
                              onClick={() => fixInvalidCsvRow(idx)}
                              className="rounded bg-[#1D4077] px-2 py-0.5 text-[10px] font-bold text-white"
                            >
                              Auto-Fix GSTIN
                            </button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#0B7A69]">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Valid
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setImportOpen(false)}
                className="rounded-xl border border-[#D5DCE6] px-4 py-2 text-xs font-semibold text-[#5A6675]"
              >
                Cancel
              </button>
              <button
                disabled={csvRows.some((r) => Boolean(r.error))}
                onClick={commitCsvImport}
                className="rounded-xl bg-[#0B7A69] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                Import Verified Rows ({csvRows.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
