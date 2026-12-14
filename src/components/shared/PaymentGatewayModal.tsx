import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, CreditCard, Lock, RefreshCw, X } from 'lucide-react';
import { PaymentOrder } from '../../types/ecosystem';
import { formatINR } from '../../utils/formatters';

interface PaymentGatewayModalProps {
  open: boolean;
  productLabel: string;
  baseAmountInr: number;
  retryOrderId?: string;
  onComplete: (result: {
    method: PaymentOrder['method'];
    shouldFail: boolean;
  }) => void;
  onClose: () => void;
}

export const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({
  open,
  productLabel,
  baseAmountInr,
  retryOrderId,
  onComplete,
  onClose,
}) => {
  const [method, setMethod] = useState<PaymentOrder['method']>('UPI');
  const [processing, setProcessing] = useState<null | 'success' | 'fail'>(null);

  if (!open) return null;

  const gstInr = Math.round(baseAmountInr * 0.18);
  const totalInr = baseAmountInr + gstInr;

  const triggerOutcome = (shouldFail: boolean) => {
    setProcessing(shouldFail ? 'fail' : 'success');
    setTimeout(() => {
      setProcessing(null);
      onComplete({ method, shouldFail });
    }, 750);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12294D]/50 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-lg rounded-2xl border border-[#D5DCE6] bg-white shadow-elevated overflow-hidden">
        <div className="flex items-center justify-between bg-[#12294D] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 text-[#93C5FD]" />
            <div>
              <div className="text-sm font-bold">Simulated Payment Gateway</div>
              <div className="text-[11px] text-white/75">
                Server-to-server signed webhook confirmation (Slide 5)
              </div>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-white/75 hover:bg-white/10">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {retryOrderId && (
            <div className="flex items-center gap-2 rounded-xl border border-[#F6D3AA] bg-[#FEF3E7] px-3 py-2 text-xs text-[#B4530A]">
              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
              <span>Retrying open order <strong className="font-mono">{retryOrderId}</strong></span>
            </div>
          )}

          <div className="rounded-xl border border-[#D5DCE6] bg-[#EEF2F7]/60 p-4">
            <div className="text-xs font-semibold text-[#5A6675]">Order Summary</div>
            <div className="mt-1 text-sm font-bold text-[#12294D]">{productLabel}</div>
            <div className="mt-3 space-y-1.5 border-t border-[#D5DCE6] pt-3 text-xs">
              <div className="flex justify-between text-[#5A6675]">
                <span>Base Price</span>
                <span className="font-mono tabular-nums">{formatINR(baseAmountInr)}</span>
              </div>
              <div className="flex justify-between text-[#5A6675]">
                <span>GST (18%)</span>
                <span className="font-mono tabular-nums">{formatINR(gstInr)}</span>
              </div>
              <div className="flex justify-between border-t border-[#D5DCE6] pt-2 text-sm font-bold text-[#12294D]">
                <span>Total Payable</span>
                <span className="font-mono tabular-nums">{formatINR(totalInr)}</span>
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-[#5A6675]">
              Payment Method
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(['UPI', 'Corporate Card', 'NetBanking'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                    method === m
                      ? 'border-[#1D4077] bg-[#E8EEF7] text-[#1D4077]'
                      : 'border-[#D5DCE6] bg-white text-[#5A6675] hover:bg-[#EEF2F7]'
                  }`}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  <span>{m}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-[#D5DCE6] bg-[#F8FAFC] p-3 text-[11px] text-[#5A6675]">
            <strong className="text-[#12294D]">Investor Simulation Controls:</strong> Test both happy-path signed webhook provisioning and gateway decline where the order remains Open for retry.
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              disabled={processing !== null}
              onClick={() => triggerOutcome(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#F2C0BD] bg-[#FCECEB] px-4 py-2.5 text-xs font-bold text-[#B3261E] hover:bg-[#f9dcd9] disabled:opacity-60"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {processing === 'fail' ? 'Simulating Decline...' : 'Simulate Failure'}
            </button>
            <button
              type="button"
              disabled={processing !== null}
              onClick={() => triggerOutcome(false)}
              className="flex-[1.4] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B7A69] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#096456] disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {processing === 'success'
                ? 'Verifying Signed Webhook...'
                : `Confirm & Pay ${formatINR(totalInr)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
