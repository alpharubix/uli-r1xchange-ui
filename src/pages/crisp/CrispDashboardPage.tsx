import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeIndianRupee,
  CheckCircle2,
  FileCheck2,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { CRISP_PRICING } from '../../data/seedData';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const CrispDashboardPage: React.FC = () => {
  const { state, entryMode, retryCrispReport, pushCrispSummaryToOcen } = useEcosystem();
  const navigate = useNavigate();

  const crispEnt = state.entitlements.find((e) => e.product === 'crisp');
  const credits = crispEnt?.reportCredits || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-[#12294D]">
              CRISP — Credit Intelligence &amp; Underwriting
            </h1>
            <StatusBadge label="Live Production Flow" tone="cobalt" />
          </div>
          <p className="text-xs text-[#5A6675]">
            Choose a check, pay per report (or use ULI report credits), obtain subject OTP/DigiLocker consent, and export structured reports (Slides 10–12).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {entryMode === 'uli' && (
            <div className="rounded-xl border border-[#BFD1F5] bg-[#EAF0FC] px-3.5 py-2 text-xs font-bold text-[#2B62C9]">
              ULI Report Credits: <span className="font-mono text-sm">{credits}</span>
            </div>
          )}
          <button
            onClick={() => navigate('/crisp/money/access')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B62C9] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#2250A8]"
          >
            <BadgeIndianRupee className="h-3.5 w-3.5" />
            Money Workflows
          </button>
        </div>
      </div>

      {/* Four Additions Connecting Live CRISP to ULI (Slide 12) */}
      {entryMode === 'uli' && (
        <div className="rounded-2xl border border-[#BFD1F5] bg-white p-4 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#12294D]">
              <ShieldCheck className="h-4 w-4 text-[#2B62C9]" />
              <span>Four ULI Bridges Connected to Live CRISP (Slide 12)</span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4F1] px-2.5 py-0.5 text-[11px] font-bold text-[#0B7A69]">
              <Lock className="h-3 w-3" />
              Subject OTP / Consent Always Required
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#D5DCE6] p-3">
              <div className="font-bold text-[#2B62C9]">1. Shared Login</div>
              <div className="mt-0.5 text-[#5A6675]">
                Accepts ULI SSO; links existing CRISP users via verified email.
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-[#D5DCE6] p-3">
              <div className="font-bold text-[#2B62C9]">2. Report Credits</div>
              <div className="mt-0.5 text-[#5A6675]">
                Asks ULI for paid report credits ({credits} available) per check.
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-[#D5DCE6] p-3">
              <div className="font-bold text-[#2B62C9]">3. Pre-filled Forms</div>
              <div className="mt-0.5 text-[#5A6675]">
                GSTIN &amp; entity profile arrive auto-filled from OCEN Logic.
              </div>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] border border-[#D5DCE6] p-3">
              <div className="font-bold text-[#2B62C9]">4. Summary Sync</div>
              <div className="mt-0.5 text-[#5A6675]">
                Notifies ULI when ready; shows summary badge on Account 360°.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Five Underwriting Services with Exact Slide 10 Pricing */}
      <div>
        <h2 className="mb-3 text-sm font-extrabold text-[#12294D]">
          Select an Underwriting Check (Published Pricing + 18% GST)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {CRISP_PRICING.map((svc) => (
            <div
              key={svc.service}
              className="flex flex-col justify-between rounded-2xl border border-[#D5DCE6] bg-white p-4 shadow-card hover:border-[#2B62C9] transition-all"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#EAF0FC] px-2.5 py-1 text-xs font-extrabold text-[#2B62C9]">
                    {svc.shortName}
                  </span>
                  {svc.totalInr > 0 ? (
                    <span className="font-mono text-sm font-extrabold text-[#12294D]">
                      {formatINR(svc.totalInr)}
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-[#0B7A69]">Included</span>
                  )}
                </div>
                <h3 className="mt-3 text-xs font-bold text-[#12294D] leading-snug">{svc.name}</h3>
                <p className="mt-1 text-[11px] text-[#5A6675]">{svc.coverage}</p>
                {svc.totalInr > 0 && (
                  <p className="mt-1.5 font-mono text-[10px] text-[#5A6675]">
                    {formatINR(svc.basePriceInr)} + {formatINR(svc.gstInr)} GST
                  </p>
                )}
              </div>

              <button
                onClick={() => navigate(`/crisp/check/${svc.service}`)}
                className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2B62C9] px-3 py-2 text-xs font-bold text-white hover:bg-[#2250A8]"
              >
                <span>Start {svc.shortName}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Anchor Money Workflows (Slide 10) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            id: 'save',
            title: 'Save Money',
            desc: 'Reviews existing loan accounts to identify interest rate savings & refinancing options.',
          },
          {
            id: 'rectify',
            title: 'Rectify Money',
            desc: 'Reviews overdue accounts & NACH returns to build structured cure plans.',
          },
          {
            id: 'access',
            title: 'Access Money',
            desc: 'Submits a working-capital loan request pre-bundled with verified CRISP underwriting.',
          },
        ].map((mw) => (
          <button
            key={mw.id}
            onClick={() => navigate(`/crisp/money/${mw.id}`)}
            className="rounded-2xl border border-[#D5DCE6] bg-white p-4 text-left shadow-card hover:border-[#2B62C9] transition-all"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#2B62C9]">
              Anchor Money Workflow
            </div>
            <div className="mt-1 text-sm font-extrabold text-[#12294D]">{mw.title} →</div>
            <p className="mt-1 text-xs text-[#5A6675]">{mw.desc}</p>
          </button>
        ))}
      </div>

      {/* Report History */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-[#2B62C9]" />
            <h2 className="text-sm font-extrabold text-[#12294D]">Underwriting Report History</h2>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#D5DCE6]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
              <tr>
                <th className="px-4 py-2.5">Report Ref</th>
                <th className="px-4 py-2.5">Service &amp; Subject</th>
                <th className="px-4 py-2.5">Consent</th>
                <th className="px-4 py-2.5">Status / Headline</th>
                <th className="px-4 py-2.5">OCEN Logic Sync</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5DCE6]">
              {state.crispReports.map((rep) => (
                <tr key={rep.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-4 py-3 font-mono font-bold text-[#12294D]">{rep.refCode}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#12294D]">
                      {rep.service.toUpperCase()} · {rep.entityName}
                    </div>
                    <div className="font-mono text-[11px] text-[#5A6675]">{rep.gstinOrId}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-[#0B7A69] font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {rep.consentMethod}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {rep.status === 'ready' ? (
                      <div>
                        <StatusBadge
                          label={`${rep.riskBand} Risk`}
                          tone={rep.riskBand === 'Low' ? 'emerald' : 'amber'}
                        />
                        <div className="mt-1 text-[11px] text-[#5A6675]">{rep.headlineMetric}</div>
                      </div>
                    ) : (
                      <StatusBadge label="Timed Out" tone="crimson" />
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {rep.pushedToOcenLogic ? (
                      <StatusBadge label="Synced to Account" tone="emerald" />
                    ) : rep.accountId && entryMode === 'uli' ? (
                      <button
                        onClick={() => pushCrispSummaryToOcen(rep.id)}
                        className="text-[11px] font-bold text-[#2B62C9] hover:underline"
                      >
                        Push Summary →
                      </button>
                    ) : (
                      <span className="text-[#5A6675]">Standalone</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {rep.status === 'timed_out' ? (
                      <button
                        onClick={() => retryCrispReport(rep.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#B4530A] px-3 py-1.5 text-[11px] font-bold text-white"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Try Again
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate(`/crisp/reports/${rep.id}`)}
                        className="rounded-lg bg-[#EAF0FC] px-3 py-1.5 text-[11px] font-bold text-[#2B62C9] hover:bg-[#dce6fa]"
                      >
                        View Report
                      </button>
                    )}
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
