import React from 'react';
import { Activity, Bell, Building2, MessageSquare } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const UliSupportOpsPage: React.FC = () => {
  const { state, activePersona } = useEcosystem();

  const settledCount = state.invoices.filter((i) => i.status === 'success').length;
  const totalBatches = state.debitBatches.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#12294D]">
          Alerts, WhatsApp/Email Log &amp; R1X Operations Console
        </h1>
        <p className="text-xs text-[#5A6675]">
          Real-time dispatch feed for buyer mandate links, dispute alerts, UTR settlement confirmations, and R1X Ops monitoring (Slide 3).
        </p>
      </div>

      {/* R1X Ops Summary Strip */}
      <div className="rounded-2xl border border-[#C1D1EA] bg-white p-5 shadow-card">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#12294D]">
            <Activity className="h-4 w-4 text-[#1D4077]" />
            <span>
              R1X Operations Team Monitor {activePersona === 'r1x_ops' ? '(Ops Admin Active)' : ''}
            </span>
          </div>
          <StatusBadge label="GIROPie Gateway Connected" tone="emerald" />
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl bg-[#EEF2F7]/70 p-3.5">
            <div className="text-[#5A6675]">Active Tenant Workspace</div>
            <div className="mt-1 font-bold text-[#12294D] flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-[#1D4077]" />
              {state.company.name}
            </div>
            <div className="mt-1 font-mono text-[11px] text-[#5A6675]">
              GIROPie Reg: {state.sellerKyc.registrationNo || 'Pending KYC'}
            </div>
          </div>

          <div className="rounded-xl bg-[#EEF2F7]/70 p-3.5">
            <div className="text-[#5A6675]">Consolidated Debit Batches</div>
            <div className="mt-1 text-base font-extrabold text-[#12294D] tabular-nums">
              {totalBatches} Daily Files
            </div>
            <div className="mt-0.5 text-[11px] text-[#5A6675]">
              {settledCount} UTR receipts settled cleanly
            </div>
          </div>

          <div className="rounded-xl bg-[#EEF2F7]/70 p-3.5">
            <div className="text-[#5A6675]">1st-of-Month Usage Billing</div>
            <div className="mt-1 text-base font-extrabold text-[#12294D] tabular-nums">
              {formatINR(settledCount * 12)} Seller Debit Fee
            </div>
            <div className="mt-0.5 text-[11px] text-[#5A6675]">
              GIROPie → R1X wholesale pass-through reconciled
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp & Email Dispatch Feed */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#12294D]">
          <Bell className="h-4 w-4 text-[#0B7A69]" />
          <span>Simulated WhatsApp &amp; Email Dispatch Log</span>
        </div>

        <div className="mt-4 space-y-3">
          {state.notifications.map((n) => (
            <div
              key={n.id}
              className="rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] p-4 text-xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-3.5 w-3.5 text-[#0B7A69]" />
                  <StatusBadge
                    label={n.channel}
                    tone={n.channel === 'WhatsApp' ? 'emerald' : 'cobalt'}
                  />
                  <span className="font-bold text-[#12294D]">{n.title}</span>
                </div>
                <span className="font-mono text-[11px] text-[#5A6675]">{n.timestamp}</span>
              </div>
              <div className="mt-1 text-[11px] text-[#5A6675]">Recipient: {n.recipient}</div>
              <p className="mt-2 rounded-lg bg-white p-2.5 border border-[#D5DCE6] text-[#1B2433]">
                {n.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
