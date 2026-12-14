import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  X,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';

export interface TourStepDef {
  title: string;
  portalLabel: string;
  portalColor: string;
  route: string;
  narrative: string;
  actionHint: string;
}

export const PITCH_TOUR_STEPS: TourStepDef[] = [
  {
    title: '1. Sign Up Once & Switch On Products (ULI)',
    portalLabel: 'ULI Control Plane',
    portalColor: '#1D4077',
    route: '/',
    narrative:
      'A distributor signs in once on uli.r1xchange.com. One shared identity, GST business profile, and consolidated billing center govern OCEN Logic (subscription), CRISP (per-report credits), and GiroSafe (monthly debit usage).',
    actionHint: 'Explore active product cards, or test "Plans & Checkout" to simulate idempotent payment webhooks.',
  },
  {
    title: '2. Dual Front Doors — Independent Yet Unified',
    portalLabel: 'CheckCRISP / Entry Mode',
    portalColor: '#2B62C9',
    route: '/crisp/dashboard',
    narrative:
      'CRISP is already live in production. Toggle "Entry Mode: Standalone" in the top bar to see how CheckCRISP.com looks on its own—then switch back to "Unified ULI" to see shared menus and credit credits seamlessly linked.',
    actionHint: 'Toggle Entry Mode in the top Demo Bar to compare standalone vs. ULI views.',
  },
  {
    title: '3. Sync Tally Ledger & Detect Customers Without Duplicates',
    portalLabel: 'OCEN Logic ERP',
    portalColor: '#0B7A69',
    route: '/ocen/ledger',
    narrative:
      'OCEN Logic connects to TallyPrime (Port 9000 XML) via a paired PC client. Sundry Debtors automatically become Accounts matched by GSTIN, Bank ledgers stay in Ledger only, and ambiguous names like "Life Care Pharma" go to a human Review Queue.',
    actionHint: 'Resolve "Life Care Pharma" in the Review Queue or run a simulated Tally batch sync.',
  },
  {
    title: '4. Check Retailer Credit via CRISP (Subject Consent Required)',
    portalLabel: 'OCEN Logic → CRISP',
    portalColor: '#2B62C9',
    route: '/ocen/accounts/ACC-1',
    narrative:
      'From Sanjeevini Medicals in OCEN Logic, click "Check Credit via CRISP". Details pre-fill from the ERP, 1 ULI report credit is consumed, and the retailer still grants their own OTP/DigiLocker consent before the multi-tab underwriting report generates.',
    actionHint: 'Inspect Sanjeevini Medicals’ CRISP Risk Badge or launch a fresh check.',
  },
  {
    title: '5. Set Credit Limit & Invite Buyer Mandate',
    portalLabel: 'GiroSafe Mandates',
    portalColor: '#B4530A',
    route: '/girosafe/mandates',
    narrative:
      'Informed by CRISP, the distributor sets a ₹5,00,000 credit limit and triggers an Open NACH Mandate link via GIROPie. Note: GiroSafe talks ONLY to the GIROPie server—never directly to banks.',
    actionHint: 'Look at LifeCare Pharmacy (Pending Buyer OTP) and click "Open Buyer Bank Simulator".',
  },
  {
    title: '6. Retailer Approves Bank Mandate (UMRN) & Controls Due Dates',
    portalLabel: 'Buyer Bank Portal',
    portalColor: '#12294D',
    route: '/buyer-portal/lifecare-open-250k',
    narrative:
      'On the simulated bank-hosted screen, the buyer enters bank details and OTP—no R1X or seller staff ever see credentials. A UMRN is issued immediately, and buyers retain Accept / Delay / Split / Dispute controls until debit date.',
    actionHint: 'Approve LifeCare Pharmacy’s mandate OTP or test Splitting/Disputing an invoice.',
  },
  {
    title: '7. Collect on Due Date → Daily GIROPie File → T+1 UTR & Tally Write-Back',
    portalLabel: 'GiroSafe Workbench',
    portalColor: '#B4530A',
    route: '/girosafe/collections',
    narrative:
      'Invoices move through the exact 8-state lifecycle. Click "Collect" on INV-2041, build today’s consolidated GIROPie debit file, settle T+1 with a UTR, and watch the Receipt voucher write back automatically to OCEN Logic & Tally.',
    actionHint: 'Also inspect SVP/1107 (Failed → Collect Again) and SVP/1112 (48h Inquiry).',
  },
  {
    title: '8. The Compounding Data Loop',
    portalLabel: 'Architecture Event Bus',
    portalColor: '#1D4077',
    route: '/girosafe/collections',
    narrative:
      'Every collected UTR or NACH bounce feeds back (with consent) into CRISP’s future credit intelligence, turning ERP + Underwriting + Automated Collection into one defensible B2B flywheel.',
    actionHint: 'Open the "Event Bus & GIROPie" Inspector in the top bar to view the live cross-portal trail.',
  },
];

export const PitchTourOverlay: React.FC = () => {
  const { tourOpen, setTourOpen, tourStep, setTourStep } = useEcosystem();
  const navigate = useNavigate();

  if (!tourOpen) return null;

  const step = PITCH_TOUR_STEPS[tourStep];

  const goToStep = (idx: number) => {
    setTourStep(idx);
    navigate(PITCH_TOUR_STEPS[idx].route);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 w-[390px] max-w-[calc(100vw-2rem)] rounded-2xl border border-[#C1D1EA] bg-white shadow-elevated overflow-hidden">
      <div
        className="flex items-center justify-between px-4 py-3 text-white"
        style={{ backgroundColor: step.portalColor }}
      >
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Investor Walkthrough · Step {tourStep + 1} / {PITCH_TOUR_STEPS.length}
          </span>
        </div>
        <button
          onClick={() => setTourOpen(false)}
          className="rounded-lg p-1 text-white/80 hover:bg-white/15"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
            style={{ backgroundColor: step.portalColor }}
          >
            {step.portalLabel}
          </span>
          <button
            onClick={() => navigate(step.route)}
            className="text-[11px] font-semibold text-[#1D4077] hover:underline"
          >
            Jump to Screen →
          </button>
        </div>

        <h4 className="text-sm font-bold text-[#12294D]">{step.title}</h4>
        <p className="text-xs leading-relaxed text-[#5A6675]">{step.narrative}</p>

        <div className="rounded-xl bg-[#EEF2F7] px-3 py-2 text-[11px] text-[#1B2433]">
          <strong className="text-[#12294D]">Try live:</strong> {step.actionHint}
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            disabled={tourStep === 0}
            onClick={() => goToStep(tourStep - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D5DCE6] px-3 py-1.5 text-xs font-semibold text-[#5A6675] hover:bg-[#EEF2F7] disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <div className="flex gap-1">
            {PITCH_TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goToStep(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === tourStep ? 'w-5 bg-[#1D4077]' : 'w-1.5 bg-[#D5DCE6]'
                }`}
              />
            ))}
          </div>

          {tourStep < PITCH_TOUR_STEPS.length - 1 ? (
            <button
              onClick={() => goToStep(tourStep + 1)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#1D4077] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#12294D]"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              onClick={() => setTourOpen(false)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0B7A69] px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Finish
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
