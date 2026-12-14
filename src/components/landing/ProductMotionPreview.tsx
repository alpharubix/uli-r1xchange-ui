import React from 'react';
import { Check, RefreshCw, ShieldCheck } from 'lucide-react';

interface ProductMotionPreviewProps {
  product: 'ocen' | 'crisp' | 'girosafe';
}

export const ProductMotionPreview: React.FC<ProductMotionPreviewProps> = ({ product }) => {
  if (product === 'ocen') {
    return (
      <div className="relative overflow-hidden rounded-xl border border-[#DCE7E4] bg-gradient-to-br from-[#F4FAF8] to-[#FFFFFF] p-4 h-44 flex flex-col justify-between select-none">
        {/* Mini Video Window Header */}
        <div className="flex items-center justify-between text-[10px]">
          <div className="flex items-center gap-1.5 font-semibold text-[#0B7A69]">
            <RefreshCw className="h-3 w-3 anim-ocen-spin" />
            <span>Tally Sync Preview</span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-[#D4E6E1] px-2 py-0.5 text-[9px] font-semibold text-[#0B7A69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0B7A69] anim-pulse-dot" />
            Auto-Matching
          </span>
        </div>

        {/* Animated Stage: Left Ledgers -> Center Flow -> Clean Accounts */}
        <div className="grid grid-cols-11 items-center gap-1 my-auto">
          <div className="col-span-5 space-y-1.5">
            <div className="anim-ocen-src-1 rounded-lg border border-[#DCE7E4] bg-white px-2.5 py-1.5 shadow-sm">
              <div className="text-[10px] font-semibold text-[#0F2744] truncate">
                Sanjeevini Medicals
              </div>
              <div className="text-[9px] text-[#5A6675]">Sundry Debtor · New</div>
            </div>
            <div className="anim-ocen-src-2 rounded-lg border border-[#DCE7E4] bg-white px-2.5 py-1.5 shadow-sm">
              <div className="text-[10px] font-semibold text-[#0F2744] truncate">
                LifeCare Pharmacy
              </div>
              <div className="text-[9px] text-[#5A6675]">GSTIN Matched</div>
            </div>
          </div>

          <div className="col-span-1 flex justify-center overflow-visible">
            <div className="anim-ocen-beam h-2 w-2 rounded-full bg-[#0B7A69] shadow-[0_0_8px_rgba(11,122,105,0.6)]" />
          </div>

          <div className="col-span-5 space-y-1.5">
            <div className="anim-ocen-target-1 rounded-lg border border-[#B6E0D8] bg-[#E6F4F1] px-2.5 py-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#0F2744]">Account Created</span>
                <Check className="h-3 w-3 text-[#0B7A69] anim-ocen-check" />
              </div>
              <div className="text-[9px] font-mono font-semibold text-[#0B7A69]">₹1,45,000 due</div>
            </div>
            <div className="anim-ocen-target-2 rounded-lg border border-[#B6E0D8] bg-white px-2.5 py-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-[#0F2744]">No Duplicates</span>
                <Check className="h-3 w-3 text-[#0B7A69] anim-ocen-check" />
              </div>
              <div className="text-[9px] text-[#5A6675]">Ledger linked</div>
            </div>
          </div>
        </div>

        {/* Bottom Scrubber Track */}
        <div className="h-0.5 w-full rounded-full bg-[#DCE7E4] overflow-hidden">
          <div className="h-full w-full bg-[#0B7A69] anim-vid-scrubber" />
        </div>
      </div>
    );
  }

  if (product === 'crisp') {
    return (
      <div className="relative overflow-hidden rounded-xl border border-[#DCE5F5] bg-gradient-to-br from-[#F4F8FE] to-[#FFFFFF] p-4 h-44 flex flex-col justify-between select-none">
        {/* Mini Header */}
        <div className="flex items-center justify-between text-[10px]">
          <div className="flex items-center gap-1.5 font-semibold text-[#2B62C9]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Credit Signal Engine</span>
          </div>
          <span className="anim-crisp-consent inline-flex items-center gap-1 rounded-full bg-[#E6F4F1] px-2 py-0.5 text-[9px] font-semibold text-[#0B7A69]">
            OTP Consent ✓
          </span>
        </div>

        {/* Animated Stage: Document Scan + Growing Bars + Circular Score */}
        <div className="grid grid-cols-12 items-center gap-2.5 my-auto">
          {/* Document Scanning Card */}
          <div className="col-span-4 relative overflow-hidden rounded-lg border border-[#DCE5F5] bg-white p-2 h-[72px] flex flex-col justify-between">
            <div className="space-y-1">
              <div className="h-1.5 w-10 rounded bg-[#CBD8F0]" />
              <div className="h-1.5 w-14 rounded bg-[#E6ECF8]" />
              <div className="h-1.5 w-12 rounded bg-[#E6ECF8]" />
            </div>
            <div className="text-[8px] font-semibold uppercase tracking-wider text-[#2B62C9]">
              BSA · GST · ITR
            </div>
            {/* Moving Laser Scan Line */}
            <div className="anim-crisp-scan absolute left-0 right-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#2B62C9] to-transparent" />
          </div>

          {/* Growing Financial Signal Bars */}
          <div className="col-span-4 flex items-end justify-center gap-1.5 h-[72px] rounded-lg border border-[#EAEFF8] bg-white/80 px-2 pb-2 pt-3">
            <div className="w-3 h-12 rounded-t bg-[#C4D6F7] anim-crisp-bar-1" />
            <div className="w-3 h-12 rounded-t bg-[#9CB9F1] anim-crisp-bar-2" />
            <div className="w-3 h-12 rounded-t bg-[#6290E6] anim-crisp-bar-3" />
            <div className="w-3 h-12 rounded-t bg-[#2B62C9] anim-crisp-bar-4" />
          </div>

          {/* Filling Score Ring */}
          <div className="col-span-4 flex flex-col items-center justify-center rounded-lg border border-[#DCE5F5] bg-white p-2 h-[72px]">
            <div className="relative h-10 w-10 flex items-center justify-center">
              <svg className="h-10 w-10 -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#EAF0FC"
                  strokeWidth="3.5"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  fill="none"
                  stroke="#2B62C9"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  pathLength={100}
                  className="anim-crisp-ring"
                />
              </svg>
              <span className="absolute text-[10px] font-bold text-[#0F2744]">82</span>
            </div>
            <span className="anim-crisp-signal mt-0.5 text-[9px] font-bold text-[#0B7A69]">
              Low Risk
            </span>
          </div>
        </div>

        {/* Bottom Scrubber Track */}
        <div className="h-0.5 w-full rounded-full bg-[#DCE5F5] overflow-hidden">
          <div className="h-full w-full bg-[#2B62C9] anim-vid-scrubber" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#F2DFC8] bg-gradient-to-br from-[#FDF8F2] to-[#FFFFFF] p-4 h-44 flex flex-col justify-between select-none">
      {/* Mini Header */}
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-semibold text-[#B4530A]">Automated Collection Flow</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#F2DFC8] px-2 py-0.5 text-[9px] font-semibold text-[#B4530A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#B4530A] anim-pulse-dot" />
          Live Schedule
        </span>
      </div>

      {/* Gliding Invoice Pill + Progress Track */}
      <div className="space-y-3 my-auto">
        <div className="relative h-8">
          <div className="anim-giro-glide inline-flex items-center gap-2 rounded-lg border border-[#F0D5B6] bg-white px-2.5 py-1 shadow-sm">
            <span className="text-[10px] font-bold text-[#0F2744]">Invoice #2041</span>
            <span className="font-mono text-[10px] font-bold text-[#0B7A69]">₹48,000</span>
          </div>
        </div>

        {/* Progress Track */}
        <div className="relative px-2">
          <div className="h-1 w-full rounded-full bg-[#F2DFC8] overflow-hidden">
            <div className="h-full w-full bg-gradient-to-r from-[#B4530A] to-[#0B7A69] anim-giro-track" />
          </div>

          <div className="mt-2 grid grid-cols-3 text-[9px] font-semibold">
            <div className="anim-giro-s1 text-left text-[#B4530A]">1. Mandate Ready</div>
            <div className="anim-giro-s2 text-center text-[#0F2744]">2. Due-Date Debit</div>
            <div className="anim-giro-s3 relative text-right text-[#0B7A69] font-bold">
              <span>3. Receipt Synced ✓</span>
              <span className="anim-giro-ripple absolute -top-4 right-1 h-4 w-4 rounded-full border border-[#0B7A69]" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scrubber Track */}
      <div className="h-0.5 w-full rounded-full bg-[#F2DFC8] overflow-hidden">
        <div className="h-full w-full bg-[#B4530A] anim-vid-scrubber" />
      </div>
    </div>
  );
};
