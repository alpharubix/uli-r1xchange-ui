import React, { useState } from 'react';
import {
  RefreshCw,
  Repeat,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { PaymentGatewayModal } from '../../components/shared/PaymentGatewayModal';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { ProductId, SubscriptionLifecycle } from '../../types/ecosystem';
import { formatINR } from '../../utils/formatters';

interface CheckoutTarget {
  productLabel: string;
  baseAmountInr: number;
  activateProduct?: ProductId;
  addCrispCredits?: number;
  retryOrderId?: string;
}

export const UliBillingPage: React.FC = () => {
  const {
    state,
    processPaymentOrder,
    replayOrderWebhook,
    setProductLifecycle,
  } = useEcosystem();

  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);
  const [idempotencyNotice, setIdempotencyNotice] = useState<string | null>(null);

  const crispCredits =
    state.entitlements.find((e) => e.product === 'crisp')?.reportCredits || 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#12294D]">
            Plans, Consolidated GST Checkout &amp; Access Control
          </h1>
          <p className="text-xs text-[#5A6675]">
            Supports all three charging models (Slide 4), signed server-to-server webhook idempotency (Slide 5), and expiry grace states.
          </p>
        </div>
      </div>

      {/* Three Charging Models */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* OCEN Logic Subscription */}
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <StatusBadge label="Subscription" tone="emerald" />
              <span className="font-mono text-xs text-[#5A6675]">OCENLogic.com</span>
            </div>
            <h3 className="mt-3 text-base font-extrabold text-[#12294D]">OCEN Logic ERP</h3>
            <p className="mt-1 text-xs text-[#5A6675]">
              Access stays active while plan is paid. Includes Tally XML sync, Accounts, Contacts, Deals, Tickets, and Ledger.
            </p>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-[#12294D] tabular-nums">₹2,499</span>
              <span className="text-xs text-[#5A6675]">/ month + 18% GST (₹2,949 total)</span>
            </div>
          </div>

          <button
            onClick={() =>
              setCheckoutTarget({
                productLabel: 'OCEN Logic Growth ERP (Monthly Subscription)',
                baseAmountInr: 2499,
                activateProduct: 'ocen_logic',
              })
            }
            className="mt-5 w-full rounded-xl bg-[#0B7A69] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95"
          >
            Pay &amp; Activate / Renew OCEN Logic
          </button>
        </div>

        {/* CRISP Per-Report Credits */}
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <StatusBadge label="Per Report Credit" tone="cobalt" />
              <span className="font-mono text-xs text-[#5A6675]">CheckCRISP.com</span>
            </div>
            <h3 className="mt-3 text-base font-extrabold text-[#12294D]">
              CRISP Underwriting Pack
            </h3>
            <p className="mt-1 text-xs text-[#5A6675]">
              Each paid check deducts 1 report credit across BSA (₹479), GST (₹475), ITR (₹445), or CIBIL (₹545).
            </p>
            <div className="mt-4 flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-extrabold text-[#12294D] tabular-nums">₹2,395</span>
                <span className="text-xs text-[#5A6675]"> / 5 credits + GST</span>
              </div>
              <span className="rounded-lg bg-[#EAF0FC] px-2.5 py-1 text-xs font-bold text-[#2B62C9]">
                Balance: {crispCredits} cr
              </span>
            </div>
          </div>

          <button
            onClick={() =>
              setCheckoutTarget({
                productLabel: 'CRISP Credit Pack (5 Underwriting Credits)',
                baseAmountInr: 2395,
                activateProduct: 'crisp',
                addCrispCredits: 5,
              })
            }
            className="mt-5 w-full rounded-xl bg-[#2B62C9] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95"
          >
            Buy 5 Report Credits (+18% GST)
          </button>
        </div>

        {/* GiroSafe Plan + Monthly Usage */}
        <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <StatusBadge label="Plan + Monthly Usage" tone="amber" />
              <span className="font-mono text-xs text-[#5A6675]">Girosafe.com</span>
            </div>
            <h3 className="mt-3 text-base font-extrabold text-[#12294D]">
              GiroSafe NACH Collection
            </h3>
            <p className="mt-1 text-xs text-[#5A6675]">
              Activated by platform plan, then debit transactions are billed monthly on the 1st (Slide 4 &amp; 14).
            </p>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-2xl font-extrabold text-[#12294D] tabular-nums">₹999</span>
              <span className="text-xs text-[#5A6675]">activation + ₹12/debit usage</span>
            </div>
          </div>

          <button
            onClick={() =>
              setCheckoutTarget({
                productLabel: 'GiroSafe Platform Activation (Monthly Usage Plan)',
                baseAmountInr: 999,
                activateProduct: 'girosafe',
              })
            }
            className="mt-5 w-full rounded-xl bg-[#B4530A] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95"
          >
            Pay &amp; Activate GiroSafe
          </button>
        </div>
      </div>

      {/* Subscription Lifecycle Simulator (Slide 5) */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#12294D] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#1D4077]" />
              Subscription Expiry State Simulator (Slide 5)
            </h2>
            <p className="text-xs text-[#5A6675]">
              Demonstrate to investors how ULI transitions products from Active → Reminders → Read-Only Grace → Closed while preserving customer data.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {state.entitlements.map((ent) => (
            <div
              key={ent.product}
              className="rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#12294D]">{ent.name}</span>
                <StatusBadge
                  label={ent.lifecycle.replace(/_/g, ' ')}
                  tone={
                    ent.lifecycle === 'active'
                      ? 'emerald'
                      : ent.lifecycle === 'closed'
                      ? 'crimson'
                      : 'amber'
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'active', label: 'Active' },
                    { id: 'expiring_soon', label: 'Expiring' },
                    { id: 'read_only_grace', label: 'Read-Only' },
                    { id: 'closed', label: 'Closed' },
                  ] as Array<{ id: SubscriptionLifecycle; label: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setProductLifecycle(ent.product, opt.id)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                      ent.lifecycle === opt.id
                        ? 'border-[#1D4077] bg-[#1D4077] text-white'
                        : 'border-[#D5DCE6] bg-white text-[#5A6675] hover:bg-[#EEF2F7]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Orders & Idempotent Webhook History */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#12294D]">
              Payment Orders &amp; Server-to-Server Webhook Idempotency Log
            </h2>
            <p className="text-xs text-[#5A6675]">
              Failed orders stay Open for retry; duplicate gateway webhook deliveries are safely deduplicated (Slide 5 note).
            </p>
          </div>
        </div>

        {idempotencyNotice && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#F6D3AA] bg-[#FEF3E7] px-3.5 py-2.5 text-xs text-[#B4530A]">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{idempotencyNotice}</span>
          </div>
        )}

        <div className="mt-4 overflow-x-auto rounded-xl border border-[#D5DCE6]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF2F7] text-[11px] uppercase text-[#5A6675]">
              <tr>
                <th className="px-3.5 py-2.5">Order ID</th>
                <th className="px-3.5 py-2.5">Product / Plan</th>
                <th className="px-3.5 py-2.5">Base + 18% GST</th>
                <th className="px-3.5 py-2.5">Status</th>
                <th className="px-3.5 py-2.5">Webhooks</th>
                <th className="px-3.5 py-2.5 text-right">Demo Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D5DCE6]">
              {state.orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-[#F8FAFC]">
                  <td className="px-3.5 py-3 font-mono font-bold text-[#12294D]">{ord.id}</td>
                  <td className="px-3.5 py-3">
                    <div className="font-semibold text-[#12294D]">{ord.productLabel}</div>
                    <div className="text-[11px] text-[#5A6675]">
                      {ord.createdAt} · {ord.method} {ord.invoiceNo ? `· ${ord.invoiceNo}` : ''}
                    </div>
                    {ord.failureReason && (
                      <div className="mt-1 text-[11px] font-semibold text-[#B3261E]">
                        Reason: {ord.failureReason}
                      </div>
                    )}
                  </td>
                  <td className="px-3.5 py-3 font-mono tabular-nums">
                    <div className="font-bold text-[#12294D]">{formatINR(ord.totalAmountInr)}</div>
                    <div className="text-[11px] text-[#5A6675]">
                      {formatINR(ord.baseAmountInr)} + {formatINR(ord.gstAmountInr)} GST
                    </div>
                  </td>
                  <td className="px-3.5 py-3">
                    <StatusBadge
                      label={ord.status === 'paid' ? 'Paid & Active' : 'Open (Failed)'}
                      tone={ord.status === 'paid' ? 'emerald' : 'crimson'}
                    />
                  </td>
                  <td className="px-3.5 py-3 font-mono text-[11px] text-[#5A6675]">
                    {ord.webhookCount} delivery
                    <div className="text-[10px] opacity-75">{ord.webhookIdempotencyKey}</div>
                  </td>
                  <td className="px-3.5 py-3 text-right">
                    {ord.status === 'open_failed' ? (
                      <button
                        onClick={() =>
                          setCheckoutTarget({
                            productLabel: ord.productLabel,
                            baseAmountInr: ord.baseAmountInr,
                            retryOrderId: ord.id,
                            activateProduct: ord.productLabel.includes('OCEN')
                              ? 'ocen_logic'
                              : ord.productLabel.includes('CRISP')
                              ? 'crisp'
                              : 'girosafe',
                            addCrispCredits: ord.productLabel.includes('CRISP') ? 5 : undefined,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#1D4077] px-3 py-1.5 text-[11px] font-bold text-white"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Retry Payment
                      </button>
                    ) : (
                      <button
                        onClick={() => setIdempotencyNotice(replayOrderWebhook(ord.id))}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D5DCE6] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#12294D] hover:bg-[#EEF2F7]"
                      >
                        <Repeat className="h-3 w-3" />
                        Replay Duplicate Webhook
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {checkoutTarget && (
        <PaymentGatewayModal
          open={true}
          productLabel={checkoutTarget.productLabel}
          baseAmountInr={checkoutTarget.baseAmountInr}
          retryOrderId={checkoutTarget.retryOrderId}
          onClose={() => setCheckoutTarget(null)}
          onComplete={({ method, shouldFail }) => {
            processPaymentOrder({
              productLabel: checkoutTarget.productLabel,
              baseAmountInr: checkoutTarget.baseAmountInr,
              method,
              shouldFail,
              activateProduct: checkoutTarget.activateProduct,
              addCrispCredits: checkoutTarget.addCrispCredits,
              retryOrderId: checkoutTarget.retryOrderId,
            });
            setCheckoutTarget(null);
          }}
        />
      )}
    </div>
  );
};
