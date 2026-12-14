import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BadgeIndianRupee, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const CrispMoneyWorkflowPage: React.FC = () => {
  const { workflow } = useParams();
  const navigate = useNavigate();
  const { state, notify } = useEcosystem();

  const tab =
    workflow === 'rectify' || workflow === 'access' ? workflow : 'save';

  const [loanAmount, setLoanAmount] = useState(2500000);
  const [tenureMonths, setTenureMonths] = useState(12);
  const [submitted, setSubmitted] = useState(false);

  const overdueInvoices = state.invoices.filter(
    (i) => i.status === 'failed' || i.status === 'inquiry' || i.status === 'on_hold'
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#12294D]">
            CRISP Anchor Money Workflows (Slide 10)
          </h1>
          <p className="text-xs text-[#5A6675]">
            Save Money (review loans), Rectify Money (review overdue accounts), and Access Money (submit a loan request).
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        {[
          { id: 'save', label: 'Save Money (Loans)' },
          { id: 'rectify', label: 'Rectify Money (Overdues)' },
          { id: 'access', label: 'Access Money (Loan Request)' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => navigate(`/crisp/money/${t.id}`)}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === t.id
                ? 'bg-[#2B62C9] text-white'
                : 'bg-white border border-[#D5DCE6] text-[#5A6675]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'save' && (
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card space-y-4">
          <h2 className="text-sm font-extrabold text-[#12294D]">
            Active Loan Accounts &amp; Interest Optimization Review
          </h2>
          <div className="overflow-x-auto rounded-xl border border-[#D5DCE6]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
                <tr>
                  <th className="px-4 py-2.5">Lender &amp; Facility</th>
                  <th className="px-4 py-2.5">Outstanding</th>
                  <th className="px-4 py-2.5">Current APR</th>
                  <th className="px-4 py-2.5">Estimated Annual Savings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D5DCE6]">
                <tr>
                  <td className="px-4 py-3 font-bold text-[#12294D]">NBFC Working Capital OD</td>
                  <td className="px-4 py-3 font-mono">{formatINR(1850000)}</td>
                  <td className="px-4 py-3 font-mono text-[#B3261E]">15.4% p.a.</td>
                  <td className="px-4 py-3 font-mono font-bold text-[#0B7A69]">
                    Save {formatINR(74000)}/yr via Refinance
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-bold text-[#12294D]">Supply Chain Invoice Line</td>
                  <td className="px-4 py-3 font-mono">{formatINR(920000)}</td>
                  <td className="px-4 py-3 font-mono text-[#12294D]">11.2% p.a.</td>
                  <td className="px-4 py-3 text-[#5A6675]">Competitive Rate</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'rectify' && (
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card space-y-4">
          <h2 className="text-sm font-extrabold text-[#12294D]">
            Overdue &amp; Exception Accounts Requiring Remediation
          </h2>
          <div className="space-y-3">
            {overdueInvoices.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F2C0BD] bg-[#FCECEB]/50 p-4 text-xs"
              >
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="h-4 w-4 text-[#B3261E] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#12294D]">
                      {inv.invoiceNumber} · {inv.buyerName} ({formatINR(inv.amountInr)})
                    </div>
                    <div className="text-[#5A6675]">{inv.lastUpdatedNote}</div>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/girosafe/collections')}
                  className="rounded-lg bg-[#B4530A] px-3 py-1.5 font-bold text-white"
                >
                  Open in GiroSafe →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'access' && (
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-6 shadow-card space-y-4 max-w-2xl">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#12294D]">
            <BadgeIndianRupee className="h-4 w-4 text-[#2B62C9]" />
            <span>Submit Working-Capital Loan Request</span>
          </div>
          <p className="text-xs text-[#5A6675]">
            Bundles your latest verified CRISP BSA/GST/CIBIL reports and GiroSafe mandate collection track record for anchor/lender underwriting.
          </p>

          {submitted ? (
            <div className="rounded-xl border border-[#B6E0D8] bg-[#E6F4F1] p-4 text-xs text-[#0B7A69] space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="h-4 w-4" />
                Loan Request Submitted (#REQ-CRISP-7721)
              </div>
              <p>
                Facility of {formatINR(loanAmount)} for {tenureMonths} months packaged with {state.crispReports.length} verified CRISP reports.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
                notify('Loan Request Submitted', 'Pre-packaged with CRISP reports.', 'emerald');
              }}
              className="space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-[#12294D]">Requested Credit Line (₹)</label>
                  <input
                    type="number"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#12294D]">Tenure (Months)</label>
                  <input
                    type="number"
                    value={tenureMonths}
                    onChange={(e) => setTenureMonths(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono font-bold"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {state.crispReports
                  .filter((r) => r.status === 'ready')
                  .map((r) => (
                    <StatusBadge key={r.id} label={`Attached: ${r.refCode}`} tone="cobalt" />
                  ))}
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#2B62C9] px-5 py-2.5 font-bold text-white"
              >
                Submit Access Money Application →
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
