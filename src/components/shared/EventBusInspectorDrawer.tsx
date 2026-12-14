import React, { useState } from 'react';
import { Activity, Database, MessageSquare, Shield, X } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from './StatusBadge';

const OWNERSHIP_MATRIX = [
  { record: 'Company, users & roles', owner: 'ULI', shared: 'All products', key: 'Company ID' },
  { record: 'Plans, payments & access', owner: 'ULI', shared: 'Own access only', key: 'Company ID + product' },
  { record: 'Ledger entries', owner: 'OCEN Logic', shared: 'CRISP summary (consent)', key: 'Tally company + ledger ID' },
  { record: 'Customer account', owner: 'OCEN Logic', shared: 'CRISP & GiroSafe', key: 'GSTIN, then account ID' },
  { record: 'Invoice', owner: 'OCEN Logic', shared: 'GiroSafe', key: 'Invoice no. + seller' },
  { record: 'Credit report', owner: 'CRISP', shared: 'Status & summary (consent)', key: 'Report reference ID' },
  { record: 'Mandate', owner: 'GiroSafe', shared: 'OCEN Logic status & limit', key: 'UMRN' },
  { record: 'Debit result', owner: 'GiroSafe (GIROPie)', shared: 'OCEN Logic; CRISP (consent)', key: 'UTR + invoice no.' },
];

export const EventBusInspectorDrawer: React.FC = () => {
  const { state, inspectorOpen, setInspectorOpen } = useEcosystem();
  const [tab, setTab] = useState<'events' | 'ownership' | 'notifications'>('events');

  if (!inspectorOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#12294D]/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-elevated border-l border-[#D5DCE6]">
        <div className="flex items-center justify-between border-b border-[#D5DCE6] bg-[#12294D] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Activity className="h-5 w-5 text-[#93C5FD]" />
            <div>
              <h3 className="text-sm font-bold">
                R1Xchange Architecture Inspector (Event Bus · GIROPie · Tally)
              </h3>
              <p className="text-[11px] text-white/75">
                Live simulated inter-portal events &amp; Slide 17 Single-Owner Privacy Boundaries
              </p>
            </div>
          </div>
          <button
            onClick={() => setInspectorOpen(false)}
            className="rounded-lg p-1.5 text-white/75 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex border-b border-[#D5DCE6] bg-[#EEF2F7] px-4 pt-2 gap-1">
          <button
            onClick={() => setTab('events')}
            className={`flex items-center gap-1.5 rounded-t-lg px-3.5 py-2 text-xs font-semibold ${
              tab === 'events'
                ? 'bg-white text-[#12294D] border border-b-0 border-[#D5DCE6]'
                : 'text-[#5A6675] hover:text-[#12294D]'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            Event Bus ({state.events.length})
          </button>
          <button
            onClick={() => setTab('ownership')}
            className={`flex items-center gap-1.5 rounded-t-lg px-3.5 py-2 text-xs font-semibold ${
              tab === 'ownership'
                ? 'bg-white text-[#12294D] border border-b-0 border-[#D5DCE6]'
                : 'text-[#5A6675] hover:text-[#12294D]'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            Data Ownership (Slide 17)
          </button>
          <button
            onClick={() => setTab('notifications')}
            className={`flex items-center gap-1.5 rounded-t-lg px-3.5 py-2 text-xs font-semibold ${
              tab === 'notifications'
                ? 'bg-white text-[#12294D] border border-b-0 border-[#D5DCE6]'
                : 'text-[#5A6675] hover:text-[#12294D]'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            WhatsApp &amp; Email ({state.notifications.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {tab === 'events' &&
            state.events.map((evt) => (
              <div
                key={evt.id}
                className="rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[#5A6675]">{evt.timestamp}</span>
                    <StatusBadge
                      label={evt.eventType}
                      tone={
                        evt.status === 'delivered'
                          ? 'emerald'
                          : evt.status === 'warning'
                          ? 'amber'
                          : 'crimson'
                      }
                    />
                  </div>
                  <span className="font-semibold text-[#1D4077]">
                    {evt.source.toUpperCase()} → {evt.target}
                  </span>
                </div>
                <p className="mt-2 font-medium text-[#1B2433]">{evt.summary}</p>
                <pre className="mt-2 overflow-x-auto rounded-lg bg-[#12294D] px-3 py-2 font-mono text-[11px] text-[#E2E8F0]">
                  {evt.payloadPreview}
                </pre>
              </div>
            ))}

          {tab === 'ownership' && (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-xl border border-[#C1D1EA] bg-[#E8EEF7] p-3.5 text-xs text-[#1D4077]">
                <Shield className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Strict Isolation Invariant (Slide 3 &amp; 17):</strong> ULI never stores raw Tally ledgers, full CRISP credit reports, or buyer bank account credentials. Every record has one owner; products read summaries strictly via consent &amp; API Gateway.
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-[#D5DCE6]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
                    <tr>
                      <th className="px-3 py-2.5">Record</th>
                      <th className="px-3 py-2.5">Owner</th>
                      <th className="px-3 py-2.5">Who Else Sees It</th>
                      <th className="px-3 py-2.5">Match Key</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D5DCE6] bg-white">
                    {OWNERSHIP_MATRIX.map((row) => (
                      <tr key={row.record}>
                        <td className="px-3 py-2.5 font-semibold text-[#12294D]">{row.record}</td>
                        <td className="px-3 py-2.5 font-semibold text-[#0B7A69]">{row.owner}</td>
                        <td className="px-3 py-2.5 text-[#5A6675]">{row.shared}</td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-[#1B2433]">
                          {row.key}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'notifications' &&
            state.notifications.map((n) => (
              <div
                key={n.id}
                className="rounded-xl border border-[#D5DCE6] bg-white p-3.5 text-xs shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <StatusBadge
                    label={n.channel}
                    tone={n.channel === 'WhatsApp' ? 'emerald' : 'cobalt'}
                  />
                  <span className="font-mono text-[11px] text-[#5A6675]">{n.timestamp}</span>
                </div>
                <div className="mt-2 font-bold text-[#12294D]">{n.title}</div>
                <div className="text-[11px] text-[#5A6675]">To: {n.recipient}</div>
                <p className="mt-1.5 rounded-lg bg-[#EEF2F7]/70 p-2.5 text-[#1B2433]">{n.body}</p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
