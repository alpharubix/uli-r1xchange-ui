import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';

export const UliConsentsPage: React.FC = () => {
  const { state, toggleConsent } = useEcosystem();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#12294D]">
          Consent Vault &amp; Cross-Product Audit Log
        </h1>
        <p className="text-xs text-[#5A6675]">
          Governs how OCEN Logic, CRISP, and GiroSafe exchange summaries across the ULI Event Bus (Slide 3, 12 &amp; 17).
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-[#C1D1EA] bg-[#E8EEF7] p-4 text-xs text-[#1D4077]">
        <Lock className="h-4 w-4 shrink-0 mt-0.5" />
        <div>
          <strong>Subject Consent Invariant (Slide 12 &amp; 17):</strong> Enabling data sharing below never bypasses the checked party&apos;s own OTP or DigiLocker consent inside CRISP, and ULI never persists raw Tally ledgers, full credit reports, or buyer bank credentials.
        </div>
      </div>

      <div className="space-y-3">
        {state.consents.map((c) => (
          <div
            key={c.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={`${c.sourceProduct.toUpperCase()} → ${c.targetProduct.toUpperCase()}`}
                  tone="navy"
                />
                {c.subjectOtpRequired && (
                  <StatusBadge label="Subject OTP Required Per Check" tone="cobalt" dot={false} />
                )}
              </div>
              <h3 className="text-sm font-bold text-[#12294D] pt-1">{c.title}</h3>
              <p className="text-xs text-[#5A6675]">{c.description}</p>
              <div className="text-[11px] font-mono text-[#5A6675]">Last updated: {c.updatedAt}</div>
            </div>

            <button
              onClick={() => toggleConsent(c.id)}
              className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                c.granted
                  ? 'bg-[#E6F4F1] text-[#0B7A69] border border-[#B6E0D8] hover:bg-[#d5ece7]'
                  : 'bg-[#FCECEB] text-[#B3261E] border border-[#F2C0BD] hover:bg-[#f9dcd9]'
              }`}
            >
              {c.granted ? 'Consent Granted (Click to Revoke)' : 'Revoked (Click to Grant)'}
            </button>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#12294D]">
          <ShieldCheck className="h-4 w-4 text-[#0B7A69]" />
          <span>Immutable Ecosystem Audit Log</span>
        </div>
        <div className="mt-4 overflow-x-auto rounded-xl border border-[#D5DCE6]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
              <tr>
                <th className="px-3.5 py-2.5">Timestamp</th>
                <th className="px-3.5 py-2.5">Event Type</th>
                <th className="px-3.5 py-2.5">Route</th>
                <th className="px-3.5 py-2.5">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5DCE6]">
              {state.events.map((ev) => (
                <tr key={ev.id}>
                  <td className="px-3.5 py-2.5 font-mono text-[#5A6675]">{ev.timestamp}</td>
                  <td className="px-3.5 py-2.5">
                    <StatusBadge
                      label={ev.eventType}
                      tone={
                        ev.status === 'delivered'
                          ? 'emerald'
                          : ev.status === 'warning'
                          ? 'amber'
                          : 'crimson'
                      }
                    />
                  </td>
                  <td className="px-3.5 py-2.5 font-semibold text-[#12294D]">
                    {ev.source} → {ev.target}
                  </td>
                  <td className="px-3.5 py-2.5 text-[#5A6675]">{ev.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
