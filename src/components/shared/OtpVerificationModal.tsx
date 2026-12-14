import React, { useState } from 'react';
import { ShieldCheck, Smartphone, X } from 'lucide-react';

interface OtpVerificationModalProps {
  open: boolean;
  title: string;
  subtitle: string;
  targetLabel: string;
  accentColor?: string;
  onVerify: () => void;
  onClose: () => void;
}

export const OtpVerificationModal: React.FC<OtpVerificationModalProps> = ({
  open,
  title,
  subtitle,
  targetLabel,
  accentColor = '#1D4077',
  onVerify,
  onClose,
}) => {
  const [otp, setOtp] = useState('482910');
  const [verifying, setVerifying] = useState(false);

  if (!open) return null;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length < 4) return;
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      onVerify();
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#12294D]/45 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl border border-[#D5DCE6] bg-white p-6 shadow-elevated">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: accentColor }}
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#12294D]">{title}</h3>
              <p className="text-xs text-[#5A6675]">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#5A6675] hover:bg-[#EEF2F7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="mt-5 space-y-4">
          <div className="rounded-xl border border-[#D5DCE6] bg-[#EEF2F7]/70 p-3 text-xs text-[#1B2433]">
            <div className="flex items-center gap-2 font-semibold text-[#12294D]">
              <Smartphone className="h-3.5 w-3.5" />
              <span>OTP dispatched to {targetLabel}</span>
            </div>
            <p className="mt-1 text-[#5A6675]">
              Demo OTP pre-filled as <span className="font-mono font-semibold">482910</span>. Subject consent cannot be bypassed by ULI SSO.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#5A6675]">
              Enter 6-Digit Verification OTP
            </label>
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#D5DCE6] px-4 py-2.5 text-center font-mono text-xl font-bold tracking-[0.35em] text-[#12294D] focus:border-[#1D4077] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#D5DCE6] px-4 py-2 text-xs font-semibold text-[#5A6675] hover:bg-[#EEF2F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={verifying}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity disabled:opacity-60"
              style={{ backgroundColor: accentColor }}
            >
              {verifying ? 'Verifying OTP...' : 'Verify & Grant Consent'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
