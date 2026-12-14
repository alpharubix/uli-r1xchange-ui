import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Lock,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { CRISP_PRICING } from '../../data/seedData';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

const MONTHLY_FLOW = [
  { month: 'Jul', inflow: 14.2, outflow: 11.4 },
  { month: 'Aug', inflow: 15.8, outflow: 12.1 },
  { month: 'Sep', inflow: 16.4, outflow: 12.9 },
  { month: 'Oct', inflow: 19.1, outflow: 14.5 },
  { month: 'Nov', inflow: 17.6, outflow: 13.8 },
  { month: 'Dec', inflow: 18.4, outflow: 14.0 },
];

export const CrispReportPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, pushCrispSummaryToOcen, notify } = useEcosystem();

  const report = state.crispReports.find((r) => r.id === id) || state.crispReports[0];
  const svc = CRISP_PRICING.find((p) => p.service === report.service) || CRISP_PRICING[0];
  const [activeTab, setActiveTab] = useState(svc.reportTabs[0]);

  const settledGiroCount = state.invoices.filter(
    (i) => i.accountId === report.accountId && i.status === 'success'
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate('/crisp/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6675] hover:text-[#12294D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to CRISP Reports
        </button>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() =>
              notify(
                'PDF Export Prepared',
                `${report.refCode}_${report.entityName.replace(/\s+/g, '_')}.pdf simulated.`,
                'navy'
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5DCE6] bg-white px-3.5 py-2 text-xs font-bold text-[#12294D] hover:bg-[#EEF2F7]"
          >
            <Download className="h-3.5 w-3.5" />
            Export PDF
          </button>
          {report.accountId && (
            <button
              onClick={() => pushCrispSummaryToOcen(report.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B7A69] px-4 py-2 text-xs font-bold text-white"
            >
              <Send className="h-3.5 w-3.5" />
              {report.pushedToOcenLogic ? 'Synced to OCEN Logic' : 'Push Summary to OCEN Logic'}
            </button>
          )}
        </div>
      </div>

      {/* Header Card */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-6 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#EAF0FC] px-2.5 py-1 text-xs font-extrabold text-[#2B62C9]">
                {report.service.toUpperCase()} REPORT
              </span>
              <span className="font-mono text-xs font-bold text-[#5A6675]">{report.refCode}</span>
              <StatusBadge
                label={`${report.riskBand} Risk`}
                tone={report.riskBand === 'Low' ? 'emerald' : 'amber'}
              />
            </div>
            <h1 className="mt-2 text-xl font-extrabold text-[#12294D]">{report.entityName}</h1>
            <p className="mt-1 text-xs text-[#5A6675]">
              {report.gstinOrId} · Generated {report.createdAt} ·{' '}
              <span className="font-semibold text-[#0B7A69]">{report.consentMethod}</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#BFD1F5] bg-[#EAF0FC]/60 p-3.5 text-xs max-w-sm">
            <div className="flex items-center gap-1.5 font-bold text-[#2B62C9]">
              <Lock className="h-3.5 w-3.5" />
              <span>CRISP Data Vault (Slide 17)</span>
            </div>
            <p className="mt-1 text-[#5A6675]">
              Detailed statements and bureau lines live only inside CRISP. Only risk summary &amp; ref ID sync to OCEN Logic.
            </p>
          </div>
        </div>

        {/* Report Section Tabs (Exact Slide 11 sections) */}
        <div className="mt-5 flex flex-wrap gap-1.5 border-b border-[#D5DCE6]">
          {svc.reportTabs.map((tabName) => (
            <button
              key={tabName}
              onClick={() => setActiveTab(tabName)}
              className={`rounded-t-xl px-4 py-2 text-xs font-bold ${
                activeTab === tabName
                  ? 'bg-[#2B62C9] text-white'
                  : 'text-[#5A6675] hover:text-[#12294D]'
              }`}
            >
              {tabName}
            </button>
          ))}
        </div>

        {/* Active Tab Visualization */}
        <div className="pt-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3.5">
              <div className="text-[#5A6675]">Avg Monthly Inflow</div>
              <div className="mt-1 text-lg font-extrabold font-mono text-[#12294D]">
                {formatINR(report.metrics.avgMonthlyInflowInr)}
              </div>
            </div>
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3.5">
              <div className="text-[#5A6675]">Avg EOD Balance</div>
              <div className="mt-1 text-lg font-extrabold font-mono text-[#0B7A69]">
                {formatINR(report.metrics.avgEodBalanceInr)}
              </div>
            </div>
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3.5">
              <div className="text-[#5A6675]">Cheque / NACH Bounces</div>
              <div className="mt-1 text-lg font-extrabold font-mono text-[#12294D]">
                {report.metrics.bounceCount}
              </div>
            </div>
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3.5">
              <div className="text-[#5A6675]">GiroSafe Settled UTRs</div>
              <div className="mt-1 text-lg font-extrabold font-mono text-[#2B62C9]">
                {settledGiroCount} Verified
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#12294D]">
                {activeTab} — Cash Flow &amp; Monthly Trend (₹ Lakhs)
              </h3>
              <span className="text-[11px] font-semibold text-[#5A6675]">
                Inflow (Teal) vs Outflow (Navy)
              </span>
            </div>

            <div className="grid grid-cols-6 gap-3 items-end h-36 pt-4">
              {MONTHLY_FLOW.map((m) => (
                <div key={m.month} className="flex flex-col items-center gap-1 h-full justify-end">
                  <div className="flex items-end gap-1.5 h-24">
                    <div
                      className="w-4 rounded-t bg-[#0B7A69]"
                      style={{ height: `${(m.inflow / 20) * 100}%` }}
                      title={`Inflow: ₹${m.inflow}L`}
                    />
                    <div
                      className="w-4 rounded-t bg-[#1D4077]"
                      style={{ height: `${(m.outflow / 20) * 100}%` }}
                      title={`Outflow: ₹${m.outflow}L`}
                    />
                  </div>
                  <span className="text-[11px] font-mono text-[#5A6675]">{m.month}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#B6E0D8] bg-[#E6F4F1] p-4 flex items-start gap-2.5 text-xs text-[#0B7A69]">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <strong>Underwriting Takeaway ({activeTab}):</strong> {report.summaryText}{' '}
              {report.accountId && (
                <button
                  onClick={() => navigate(`/ocen/accounts/${report.accountId}`)}
                  className="ml-2 font-extrabold underline"
                >
                  Open Account in OCEN Logic to adjust Credit Limit →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
