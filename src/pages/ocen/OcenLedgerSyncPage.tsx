import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Link2,
  RefreshCw,
  WifiOff,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const OcenLedgerSyncPage: React.FC = () => {
  const { state, runTallySync, resolveTallyCandidate } = useEcosystem();

  const [syncStage, setSyncStage] = useState<
    'idle' | 'downloading' | 'pairing' | 'streaming' | 'paused_drop' | 'done'
  >('idle');
  const [progress, setProgress] = useState(0);
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'Sundry Debtors' | 'Bank Accounts' | 'writeback'>('all');

  const startSimulatedTallySync = (simulateDrop = false, addNewInvoice = false) => {
    setSyncStage('pairing');
    setProgress(22);
    setTimeout(() => {
      setSyncStage('streaming');
      setProgress(54);
      if (simulateDrop) {
        setTimeout(() => {
          setSyncStage('paused_drop');
        }, 650);
      } else {
        setTimeout(() => {
          setProgress(100);
          setSyncStage('done');
          runTallySync(addNewInvoice);
        }, 900);
      }
    }, 550);
  };

  const resumeAfterDrop = () => {
    setSyncStage('streaming');
    setProgress(82);
    setTimeout(() => {
      setProgress(100);
      setSyncStage('done');
      runTallySync(true);
    }, 750);
  };

  const filteredLedgers = state.ledgerEntries.filter((l) => {
    if (ledgerFilter === 'all') return true;
    if (ledgerFilter === 'writeback') return l.syncedFrom === 'GiroSafe Write-back';
    return l.tallyGroup === ledgerFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#12294D]">
            Ledger &amp; Tally Sync Hub (Slides 8 &amp; 9)
          </h1>
          <p className="text-xs text-[#5A6675]">
            Lightweight PC client reads TallyPrime over XML/HTTP (Port 9000) in resumable batches and converts Sundry Debtors without duplicates.
          </p>
        </div>
        <div className="text-right text-xs">
          <div className="text-[#5A6675]">Paired Company</div>
          <div className="font-bold text-[#12294D]">{state.tallyCompanyName}</div>
        </div>
      </div>

      {/* Tally PC Client Simulator Card (Slide 8) */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#0B7A69]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-extrabold text-[#12294D]">
                  Tally Desktop Connector (`OCEN-Tally-Client.exe`)
                </h2>
                <StatusBadge
                  label={`Pairing Code: ${state.tallyPairingCode}`}
                  tone="navy"
                  dot={false}
                />
                <StatusBadge label="Port 9000 XML/HTTP" tone="emerald" />
              </div>
              <p className="mt-1 text-xs text-[#5A6675]">
                Same client carries GiroSafe invoices in and writes UTR receipts back to Tally. Last sync: <span className="font-mono">{state.tallyLastSyncedAt}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSyncStage('downloading')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] px-3 py-2 text-xs font-bold text-[#12294D] hover:bg-[#EEF2F7]"
            >
              <Download className="h-3.5 w-3.5" />
              Download .exe
            </button>
            <button
              onClick={() => startSimulatedTallySync(false, true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B7A69] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#096456]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Run Delta Sync (+New Invoice)
            </button>
            <button
              onClick={() => startSimulatedTallySync(true, true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F6D3AA] bg-[#FEF3E7] px-3.5 py-2 text-xs font-bold text-[#B4530A]"
            >
              <WifiOff className="h-3.5 w-3.5" />
              Test Connection Drop &amp; Resume
            </button>
          </div>
        </div>

        {syncStage !== 'idle' && (
          <div className="rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#12294D]">
                {syncStage === 'downloading' && 'Simulated download: OCEN-Tally-Client-Setup.exe (14.2 MB) ready — run once & enter pairing code 842-917.'}
                {syncStage === 'pairing' && 'Verifying Pairing Code 842-917 & locating TallyPrime on localhost:9000...'}
                {syncStage === 'streaming' && 'Reading ledgers & vouchers in secure batches (removing repeats)...'}
                {syncStage === 'paused_drop' && 'Tally closed or internet dropped at Batch 2/4 — client paused safely without losing state.'}
                {syncStage === 'done' && 'Sync complete! Ledgers updated, customers matched, and new invoice forwarded to GiroSafe.'}
              </span>
              <span className="font-mono font-bold text-[#0B7A69]">{progress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#D5DCE6]">
              <div
                className={`h-full transition-all duration-500 ${
                  syncStage === 'paused_drop' ? 'bg-[#B4530A]' : 'bg-[#0B7A69]'
                }`}
                style={{ width: `${syncStage === 'downloading' ? 100 : progress}%` }}
              />
            </div>
            {syncStage === 'paused_drop' && (
              <div className="pt-1 flex items-center justify-between">
                <span className="text-[#B4530A] font-medium">
                  Slide 8 requirement: client waits, retries, and resumes cleanly from Batch 2.
                </span>
                <button
                  onClick={resumeAfterDrop}
                  className="rounded-lg bg-[#0B7A69] px-3 py-1.5 font-bold text-white"
                >
                  Resume from Last Batch →
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Smart Sundry Debtors Deduplication Engine (Slide 9) */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#12294D]">
              Sundry Debtors Detection &amp; Deduplication Review Queue (Slide 9)
            </h2>
            <p className="text-xs text-[#5A6675]">
              Matches by <strong>GSTIN first</strong>, then <strong>Phone + Name</strong>. Non-debtor ledgers stay in Ledger only; uncertain matches wait for human decision.
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-[#D5DCE6]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
              <tr>
                <th className="px-4 py-2.5">Tally Ledger</th>
                <th className="px-4 py-2.5">Tally Group</th>
                <th className="px-4 py-2.5">GSTIN</th>
                <th className="px-4 py-2.5">Balance</th>
                <th className="px-4 py-2.5">OCEN Logic Action</th>
                <th className="px-4 py-2.5 text-right">Review Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5DCE6]">
              {state.tallyCandidates.map((c) => (
                <tr key={c.id} className={!c.resolved ? 'bg-[#FEF3E7]/50' : ''}>
                  <td className="px-4 py-3 font-bold text-[#12294D]">{c.ledgerName}</td>
                  <td className="px-4 py-3">{c.tallyGroup}</td>
                  <td className="px-4 py-3 font-mono text-[11px]">
                    {c.gstin || <span className="text-[#B4530A] font-semibold">Missing</span>}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                    {formatINR(c.balanceInr)}
                  </td>
                  <td className="px-4 py-3 max-w-xs text-[#5A6675]">{c.reason}</td>
                  <td className="px-4 py-3 text-right">
                    {!c.resolved ? (
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          onClick={() => resolveTallyCandidate(c.id, 'linked')}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0B7A69] px-2.5 py-1.5 text-[11px] font-bold text-white"
                        >
                          <Link2 className="h-3 w-3" />
                          Link to {c.matchedAccountName}
                        </button>
                        <button
                          onClick={() => resolveTallyCandidate(c.id, 'created')}
                          className="rounded-lg border border-[#D5DCE6] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#12294D]"
                        >
                          Create New
                        </button>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0B7A69]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {c.classification === 'ledger_only'
                          ? 'Ledger Only'
                          : c.resolutionAction
                          ? `Resolved (${c.resolutionAction})`
                          : 'Synced'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ledger Entries + GiroSafe UTR Write-backs */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-sm font-extrabold text-[#12294D]">
            Synced Ledger Vouchers &amp; GiroSafe UTR Write-Backs
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All Entries' },
                { id: 'Sundry Debtors', label: 'Sundry Debtors' },
                { id: 'Bank Accounts', label: 'Bank Accounts' },
                { id: 'writeback', label: 'GiroSafe UTR Receipts' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setLedgerFilter(f.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  ledgerFilter === f.id
                    ? 'bg-[#0B7A69] text-white'
                    : 'bg-[#EEF2F7] text-[#5A6675]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#D5DCE6]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
              <tr>
                <th className="px-3.5 py-2.5">Date</th>
                <th className="px-3.5 py-2.5">Voucher</th>
                <th className="px-3.5 py-2.5">Ledger</th>
                <th className="px-3.5 py-2.5">Type</th>
                <th className="px-3.5 py-2.5">Debit / Credit</th>
                <th className="px-3.5 py-2.5">Origin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5DCE6]">
              {filteredLedgers.map((l) => (
                <tr key={l.id}>
                  <td className="px-3.5 py-2.5 font-mono">{l.date}</td>
                  <td className="px-3.5 py-2.5 font-mono font-bold text-[#12294D]">
                    {l.voucherNo}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <div className="font-bold text-[#12294D]">{l.ledgerName}</div>
                    <div className="text-[11px] text-[#5A6675]">{l.narration}</div>
                  </td>
                  <td className="px-3.5 py-2.5">{l.voucherType}</td>
                  <td className="px-3.5 py-2.5 font-mono font-bold tabular-nums">
                    {l.creditInr > 0 ? (
                      <span className="text-[#0B7A69]">+{formatINR(l.creditInr)} Cr</span>
                    ) : (
                      <span className="text-[#12294D]">{formatINR(l.debitInr)} Dr</span>
                    )}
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
    </div>
  );
};
