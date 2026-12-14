import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertOctagon,
  CalendarClock,
  CheckCircle2,
  Landmark,
  Lock,
  Split,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const BuyerPortalPage: React.FC = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { state, approveMandateAsBuyer, buyerControlInvoice } = useEcosystem();

  const mandate =
    state.mandates.find((m) => m.oneTimeLinkToken === token) ||
    state.mandates.find((m) => m.status === 'pending_buyer_otp') ||
    state.mandates[0];

  const [buyerBank, setBuyerBank] = useState('HDFC Bank Ltd.');
  const [accountLast4, setAccountLast4] = useState('7741');
  const [bankOtp, setBankOtp] = useState('619204');
  const [issuedUmrn, setIssuedUmrn] = useState<string | null>(mandate?.umrn || null);

  const [delayDate, setDelayDate] = useState('2026-12-22');
  const [disputeReason, setDisputeReason] = useState('Short quantity received — awaiting credit note');

  const controllableInvoices = state.invoices.filter((i) => i.status === 'scheduled');

  const handleApproveMandate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mandate) return;
    const umrn = approveMandateAsBuyer(mandate.oneTimeLinkToken, buyerBank);
    if (umrn) setIssuedUmrn(umrn);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="rounded-2xl bg-[#12294D] p-5 text-white shadow-card flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#93C5FD]">
            Buyer / Retailer Bank Simulation · GIROPie Secure Consent
          </div>
          <h1 className="mt-1 text-lg font-extrabold">
            Retailer NACH Mandate &amp; Debit Schedule Control
          </h1>
          <p className="text-xs text-white/75">
            Demonstrates the buyer&apos;s experience in Slides 13–15: bank credentials never pass through R1X or Seller staff, and buyers retain Accept / Delay / Split / Dispute control until debit date.
          </p>
        </div>
        <button
          onClick={() => navigate('/girosafe/collections')}
          className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25"
        >
          Return to Seller Workbench →
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Mandate Bank Approval */}
        <div className="lg:col-span-5 rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#12294D]">
              <Landmark className="h-4 w-4 text-[#1D4077]" />
              <span>Bank Mandate Approval</span>
            </div>
            <StatusBadge
              label={mandate?.status === 'active' || issuedUmrn ? 'UMRN Active' : 'Pending OTP'}
              tone={mandate?.status === 'active' || issuedUmrn ? 'emerald' : 'amber'}
            />
          </div>

          {mandate && (
            <div className="rounded-xl bg-[#EEF2F7]/70 p-3.5 text-xs space-y-1">
              <div className="text-[#5A6675]">Seller Requesting Mandate</div>
              <div className="font-bold text-[#12294D]">{state.company.name}</div>
              <div className="text-[#5A6675]">
                Buyer: <strong>{mandate.buyerName}</strong>
              </div>
              <div className="pt-1 flex justify-between border-t border-[#D5DCE6]">
                <span>Mandate Type:</span>
                <strong className="capitalize">{mandate.type} Mandate</strong>
              </div>
              <div className="flex justify-between">
                <span>Max Debit Limit:</span>
                <strong className="font-mono text-[#0B7A69]">
                  {formatINR(mandate.limitInr)}
                </strong>
              </div>
            </div>
          )}

          {mandate?.status === 'active' || issuedUmrn ? (
            <div className="rounded-xl border border-[#B6E0D8] bg-[#E6F4F1] p-4 text-xs text-[#0B7A69] space-y-1">
              <div className="flex items-center gap-1.5 font-extrabold">
                <CheckCircle2 className="h-4 w-4" />
                <span>Bank Registered &amp; UMRN Issued</span>
              </div>
              <div className="font-mono text-sm font-extrabold text-[#12294D]">
                {issuedUmrn || mandate?.umrn}
              </div>
              <p className="pt-1">
                Linked invoices for {mandate?.buyerName} automatically transitioned from{' '}
                <strong>Mandate not active</strong> to <strong>Scheduled</strong>!
              </p>
            </div>
          ) : (
            <form onSubmit={handleApproveMandate} className="space-y-3 text-xs">
              <div className="flex items-start gap-2 rounded-xl border border-[#C1D1EA] bg-[#E8EEF7] p-2.5 text-[11px] text-[#1D4077]">
                <Lock className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>
                  Bank-hosted page: Seller &amp; R1X staff never see bank credentials or OTP.
                </span>
              </div>

              <div>
                <label className="font-semibold text-[#12294D]">Buyer Bank</label>
                <select
                  value={buyerBank}
                  onChange={(e) => setBuyerBank(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
                >
                  <option>HDFC Bank Ltd.</option>
                  <option>ICICI Bank</option>
                  <option>State Bank of India</option>
                  <option>Axis Bank</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-semibold text-[#12294D]">A/c Last 4 Digits</label>
                  <input
                    value={accountLast4}
                    onChange={(e) => setAccountLast4(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#12294D]">Bank Auth OTP</label>
                  <input
                    value={bankOtp}
                    onChange={(e) => setBankOtp(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono font-bold"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0B7A69] px-4 py-2.5 font-bold text-white shadow-sm hover:bg-[#096456]"
              >
                Approve Mandate &amp; Issue UMRN →
              </button>
            </form>
          )}
        </div>

        {/* Right: Buyer Invoice Controls (Accept / Delay / Split / Dispute) */}
        <div className="lg:col-span-7 rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card space-y-4">
          <div>
            <h2 className="text-sm font-extrabold text-[#12294D]">
              Upcoming Scheduled Debits — Buyer Controls (Slides 14–15)
            </h2>
            <p className="text-xs text-[#5A6675]">
              Changes allowed until debit date; seller is notified automatically. Delay &amp; Split keep status <strong>Scheduled</strong>; Dispute moves to <strong>On hold</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 rounded-xl bg-[#EEF2F7]/80 p-3 text-xs">
            <div className="flex-1 min-w-[140px]">
              <label className="text-[11px] font-semibold text-[#5A6675]">
                Reschedule / Split 2nd Date
              </label>
              <input
                type="date"
                value={delayDate}
                onChange={(e) => setDelayDate(e.target.value)}
                className="mt-0.5 w-full rounded-lg border border-[#D5DCE6] bg-white px-2.5 py-1 font-mono"
              />
            </div>
            <div className="flex-[1.5] min-w-[180px]">
              <label className="text-[11px] font-semibold text-[#5A6675]">
                Dispute Reason (if disputing)
              </label>
              <input
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                className="mt-0.5 w-full rounded-lg border border-[#D5DCE6] bg-white px-2.5 py-1"
              />
            </div>
          </div>

          <div className="space-y-3">
            {controllableInvoices.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#D5DCE6] p-6 text-center text-xs text-[#5A6675]">
                No invoices currently in <strong>Scheduled</strong> state. Approve a pending mandate or return to GiroSafe.
              </div>
            ) : (
              controllableInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] p-4 space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-extrabold text-[#12294D]">
                        {inv.invoiceNumber}
                      </span>{' '}
                      · <strong>{inv.buyerName}</strong>
                      <div className="text-[11px] text-[#5A6675]">
                        Due {inv.dueDate} · UMRN {inv.umrn}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-base font-extrabold text-[#12294D]">
                        {formatINR(inv.amountInr)}
                      </div>
                      <StatusBadge label="Scheduled" tone="amber" />
                    </div>
                  </div>

                  {inv.splitChildren && (
                    <div className="rounded-lg bg-white p-2 border border-[#D5DCE6] text-[11px] text-[#B4530A] font-semibold">
                      Split active:{' '}
                      {inv.splitChildren
                        .map((s) => `${s.label} (${formatINR(s.amountInr)} on ${s.dueDate})`)
                        .join(' + ')}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => buyerControlInvoice(inv.id, 'accept')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0B7A69] px-3 py-1.5 font-bold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Accept
                    </button>
                    <button
                      onClick={() =>
                        buyerControlInvoice(inv.id, 'delay', { newDate: delayDate })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D5DCE6] bg-white px-3 py-1.5 font-bold text-[#12294D] hover:bg-[#EEF2F7]"
                    >
                      <CalendarClock className="h-3.5 w-3.5 text-[#B4530A]" />
                      Delay to {delayDate}
                    </button>
                    <button
                      onClick={() =>
                        buyerControlInvoice(inv.id, 'split', { newDate: delayDate })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D5DCE6] bg-white px-3 py-1.5 font-bold text-[#12294D] hover:bg-[#EEF2F7]"
                    >
                      <Split className="h-3.5 w-3.5 text-[#2B62C9]" />
                      Split 50/50
                    </button>
                    <button
                      onClick={() =>
                        buyerControlInvoice(inv.id, 'dispute', { disputeReason })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#F2C0BD] bg-[#FCECEB] px-3 py-1.5 font-bold text-[#B3261E]"
                    >
                      <AlertOctagon className="h-3.5 w-3.5" />
                      Dispute (On Hold)
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
