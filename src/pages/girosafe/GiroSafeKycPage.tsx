import React, { useState } from 'react';
import { CheckCircle2, Clock, FastForward, ShieldCheck } from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { StatusBadge } from '../../components/shared/StatusBadge';

export const GiroSafeKycPage: React.FC = () => {
  const { state, submitSellerKyc, fastForwardSellerKyc } = useEcosystem();

  const [pan, setPan] = useState(state.sellerKyc.pan);
  const [gstin, setGstin] = useState(state.sellerKyc.gstin);
  const [settlementBank, setSettlementBank] = useState(state.sellerKyc.settlementBank);
  const [accountMask, setAccountMask] = useState(state.sellerKyc.accountMask);
  const [ifsc, setIfsc] = useState(state.sellerKyc.ifsc);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSellerKyc({ pan, gstin, settlementBank, accountMask, ifsc });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-[#12294D]">
          GiroSafe Seller KYC &amp; Collection Account Setup (Slide 13)
        </h1>
        <p className="text-xs text-[#5A6675]">
          Seller submits PAN, GSTIN, and settlement bank details → GiroSafe sends KYC request to GIROPie → Bank/NACH verifies in 24–48 hours and returns a Seller Registration No.
        </p>
      </div>

      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-6 shadow-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#12294D]">
            <ShieldCheck className="h-5 w-5 text-[#B4530A]" />
            <span>Seller Verification Status</span>
          </div>
          <StatusBadge
            label={
              state.sellerKyc.status === 'verified'
                ? `Active · ${state.sellerKyc.registrationNo}`
                : state.sellerKyc.status === 'pending_verification'
                ? 'Pending Bank/NACH (24–48h)'
                : 'Not Submitted'
            }
            tone={
              state.sellerKyc.status === 'verified'
                ? 'emerald'
                : state.sellerKyc.status === 'pending_verification'
                ? 'amber'
                : 'neutral'
            }
          />
        </div>

        {state.sellerKyc.status === 'pending_verification' && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F6D3AA] bg-[#FEF3E7] p-4 text-xs text-[#B4530A]">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0" />
              <span>
                GIROPie registered your KYC request ({state.sellerKyc.submittedAt}). Bank verification takes 24–48 hours.
              </span>
            </div>
            <button
              onClick={fastForwardSellerKyc}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B7A69] px-3 py-1.5 font-bold text-white"
            >
              <FastForward className="h-3.5 w-3.5" />
              Fast-Forward 24–48h Approval (Demo)
            </button>
          </div>
        )}

        {state.sellerKyc.status === 'verified' && (
          <div className="flex items-center gap-2.5 rounded-xl border border-[#B6E0D8] bg-[#E6F4F1] p-4 text-xs text-[#0B7A69]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Collection account is ON! GIROPie Registration No.:{' '}
              <strong className="font-mono">{state.sellerKyc.registrationNo}</strong>. You can now invite retailers and generate UMRN mandates.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-[#12294D]">Seller PAN</label>
              <input
                value={pan}
                onChange={(e) => setPan(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3.5 py-2 font-mono uppercase"
              />
            </div>
            <div>
              <label className="font-semibold text-[#12294D]">Seller GSTIN</label>
              <input
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3.5 py-2 font-mono uppercase"
              />
            </div>
            <div>
              <label className="font-semibold text-[#12294D]">Settlement Bank Name</label>
              <input
                value={settlementBank}
                onChange={(e) => setSettlementBank(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3.5 py-2"
              />
            </div>
            <div>
              <label className="font-semibold text-[#12294D]">Bank Account Number</label>
              <input
                value={accountMask}
                onChange={(e) => setAccountMask(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3.5 py-2 font-mono"
              />
            </div>
            <div>
              <label className="font-semibold text-[#12294D]">IFSC Code</label>
              <input
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3.5 py-2 font-mono uppercase"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-[#B4530A] px-5 py-2.5 font-bold text-white shadow-sm hover:bg-[#974406]"
          >
            {state.sellerKyc.status === 'verified'
              ? 'Re-submit KYC Update via GIROPie'
              : 'Submit KYC to GIROPie Server →'}
          </button>
        </form>
      </div>
    </div>
  );
};
