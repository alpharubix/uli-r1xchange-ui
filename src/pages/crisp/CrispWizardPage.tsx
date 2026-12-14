import React, { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileUp,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { CRISP_PRICING } from '../../data/seedData';
import { CrispServiceType } from '../../types/ecosystem';
import { PaymentGatewayModal } from '../../components/shared/PaymentGatewayModal';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { formatINR } from '../../utils/formatters';

export const CrispWizardPage: React.FC = () => {
  const { service: rawService } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, entryMode, runCrispReport, processPaymentOrder } = useEcosystem();

  const service: CrispServiceType =
    rawService === 'gst' ||
    rawService === 'itr' ||
    rawService === 'cibil' ||
    rawService === 'kyc'
      ? rawService
      : 'bsa';

  const svcMeta = CRISP_PRICING.find((p) => p.service === service)!;
  const prefillAccountId = searchParams.get('accountId') || state.accounts[0]?.id;
  const linkedAccount = state.accounts.find((a) => a.id === prefillAccountId);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedAccountId, setSelectedAccountId] = useState(linkedAccount?.id || '');
  const [entityName, setEntityName] = useState(
    entryMode === 'uli' && linkedAccount ? linkedAccount.name : 'Sanjeevini Medicals'
  );
  const [gstinOrId, setGstinOrId] = useState(
    entryMode === 'uli' && linkedAccount?.gstin
      ? linkedAccount.gstin
      : service === 'kyc'
      ? '4829 7710 3319'
      : '27AAFCS4411D1Z2'
  );

  // Service-specific inputs (Slide 11)
  const [uploadedFileName, setUploadedFileName] = useState('HDFC_Bank_Statement_12M.pdf');
  const [bankName, setBankName] = useState('HDFC Bank Ltd.');
  const [accountType, setAccountType] = useState('Current Account · Pvt Ltd / Prop');
  const [subjectEmail, setSubjectEmail] = useState(linkedAccount?.email || 'suresh@sanjeevinimeds.in');
  const [otpInput, setOtpInput] = useState('482910');
  const [digiLockerConsent, setDigiLockerConsent] = useState(true);
  const [simulateTimeout, setSimulateTimeout] = useState(false);

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [paidDirect, setPaidDirect] = useState(false);

  const credits =
    state.entitlements.find((e) => e.product === 'crisp')?.reportCredits || 0;
  const canUseUliCredit = entryMode === 'uli' && credits > 0;

  const handleSelectAccount = (accId: string) => {
    setSelectedAccountId(accId);
    const acc = state.accounts.find((a) => a.id === accId);
    if (acc) {
      setEntityName(acc.name);
      setGstinOrId(service === 'kyc' ? '4829 7710 3319' : acc.gstin || acc.pan || '');
      setSubjectEmail(acc.email);
    }
  };

  const executeProcessing = () => {
    setStep(4);
    setTimeout(() => {
      const consentLabel =
        service === 'bsa'
          ? 'Bank Statement File + Subject OTP'
          : service === 'gst'
          ? 'GST Portal OTP Verified by Buyer'
          : service === 'itr'
          ? 'Verification Link + Secure ITR Login'
          : service === 'cibil'
          ? 'Bureau Mobile OTP Verified'
          : 'Aadhaar OTP + DigiLocker Consent';

      const res = runCrispReport({
        service,
        entityName,
        gstinOrId,
        accountId: entryMode === 'uli' && selectedAccountId ? selectedAccountId : undefined,
        consentMethod: consentLabel,
        useUliCredit: !paidDirect && canUseUliCredit,
        simulateTimeout: service === 'itr' && simulateTimeout,
      });

      if (res.ok && res.report) {
        if (res.report.status === 'timed_out') {
          navigate('/crisp/dashboard');
        } else {
          navigate(`/crisp/reports/${res.report.id}`);
        }
      } else {
        setStep(3);
      }
    }, 1100);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/crisp/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6675] hover:text-[#12294D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to CRISP Checks
        </button>

        <div className="flex gap-1.5">
          {CRISP_PRICING.map((p) => (
            <button
              key={p.service}
              onClick={() => navigate(`/crisp/check/${p.service}`)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                p.service === service
                  ? 'bg-[#2B62C9] text-white'
                  : 'bg-white border border-[#D5DCE6] text-[#5A6675]'
              }`}
            >
              {p.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Wizard Container */}
      <div className="rounded-2xl border border-[#D5DCE6] bg-white p-6 shadow-card space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#2B62C9]">
              Slide 11 Underwriting Flow
            </span>
            <h1 className="text-xl font-extrabold text-[#12294D]">{svcMeta.name}</h1>
            <p className="text-xs text-[#5A6675]">{svcMeta.coverage}</p>
          </div>
          {svcMeta.totalInr > 0 ? (
            <div className="text-right">
              <div className="text-xs text-[#5A6675]">Report Fee (incl. 18% GST)</div>
              <div className="text-lg font-extrabold font-mono text-[#12294D]">
                {formatINR(svcMeta.totalInr)}
              </div>
              {canUseUliCredit && (
                <StatusBadge label={`Uses 1 of ${credits} ULI Credits`} tone="emerald" />
              )}
            </div>
          ) : (
            <StatusBadge label="No Listed Fee (Included)" tone="emerald" />
          )}
        </div>

        {/* 5-Stage Progress Indicator */}
        <div className="grid grid-cols-5 gap-2">
          {['1. Start', '2. Details', '3. Permission', '4. Processing', '5. Report'].map(
            (label, i) => {
              const sNum = i + 1;
              return (
                <div
                  key={label}
                  className={`rounded-xl border px-2.5 py-2 text-center text-[11px] font-bold ${
                    step === sNum
                      ? 'border-[#2B62C9] bg-[#EAF0FC] text-[#2B62C9]'
                      : step > sNum
                      ? 'border-[#B6E0D8] bg-[#E6F4F1] text-[#0B7A69]'
                      : 'border-[#D5DCE6] bg-[#F8FAFC] text-[#5A6675]'
                  }`}
                >
                  {label}
                </div>
              );
            }
          )}
        </div>

        {/* Step 1: Start & Pre-fill */}
        {step === 1 && (
          <div className="space-y-4">
            {entryMode === 'uli' && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#BFD1F5] bg-[#EAF0FC] p-3.5 text-xs text-[#2B62C9]">
                <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <strong>ULI Account Pre-fill Active:</strong> Select an OCEN Logic account below to pre-populate GSTIN/PAN &amp; business details automatically (Slide 12).
                </div>
              </div>
            )}

            {entryMode === 'uli' && (
              <div>
                <label className="block text-xs font-semibold text-[#12294D]">
                  Pull Subject From OCEN Logic Account
                </label>
                <select
                  value={selectedAccountId}
                  onChange={(e) => handleSelectAccount(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D5DCE6] px-3.5 py-2.5 text-sm"
                >
                  <option value="">Manual entry</option>
                  {state.accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.gstin || 'No GSTIN'})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#12294D]">
                  Subject Business / Entity Name
                </label>
                <input
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12294D]">
                  {service === 'kyc'
                    ? '12-Digit Aadhaar Number'
                    : service === 'gst'
                    ? '15-Character GSTIN'
                    : 'GSTIN / PAN / Bureau ID'}
                </label>
                <input
                  value={gstinOrId}
                  onChange={(e) => setGstinOrId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3.5 py-2 font-mono text-sm uppercase"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              {svcMeta.totalInr > 0 && !canUseUliCredit && !paidDirect ? (
                <button
                  onClick={() => setPayModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2B62C9] px-5 py-2.5 text-xs font-bold text-white"
                >
                  Pay {formatINR(svcMeta.totalInr)} (incl. GST) &amp; Continue →
                </button>
              ) : (
                <button
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2B62C9] px-5 py-2.5 text-xs font-bold text-white"
                >
                  Continue to Details
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Details (Service-Specific) */}
        {step === 2 && (
          <div className="space-y-4">
            {service === 'bsa' && (
              <>
                <div className="rounded-xl border-2 border-dashed border-[#BFD1F5] bg-[#F8FAFC] p-5 text-center">
                  <FileUp className="mx-auto h-7 w-7 text-[#2B62C9]" />
                  <div className="mt-2 text-xs font-bold text-[#12294D]">
                    Simulated Statement File Attached: <span className="font-mono">{uploadedFileName}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#5A6675]">
                    Supports multi-month PDF statements with optional PDF password.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setUploadedFileName('HDFC_Statement_Jan_Dec_2026_Verified.pdf')
                    }
                    className="mt-2 rounded-lg border border-[#D5DCE6] bg-white px-3 py-1 text-[11px] font-semibold text-[#2B62C9]"
                  >
                    Attach Additional Month PDF
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-semibold text-[#12294D]">Bank &amp; Account No.</label>
                    <input
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-[#12294D]">Company &amp; Account Type</label>
                    <input
                      value={accountType}
                      onChange={(e) => setAccountType(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
                    />
                  </div>
                </div>
              </>
            )}

            {service === 'gst' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-[#12294D]">15-Character GSTIN</label>
                  <input
                    value={gstinOrId}
                    onChange={(e) => setGstinOrId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#12294D]">Analysis Period</label>
                  <input
                    defaultValue="Dec 2025 – Nov 2026 (12 Months)"
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
                  />
                </div>
              </div>
            )}

            {service === 'itr' && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-[#12294D]">Subject Email for Verification Link</label>
                  <input
                    value={subjectEmail}
                    onChange={(e) => setSubjectEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
                  />
                </div>
                <label className="flex items-center gap-2 rounded-xl border border-[#F6D3AA] bg-[#FEF3E7] p-3 text-[#B4530A] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateTimeout}
                    onChange={(e) => setSimulateTimeout(e.target.checked)}
                  />
                  <span>Simulate ITR provider session timeout (demonstrates Timed Out → Try Again flow, Slide 10–11)</span>
                </label>
              </div>
            )}

            {service === 'cibil' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-[#12294D]">Authorized Signatory Name</label>
                  <input
                    defaultValue="Suresh Nair"
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#12294D]">Date of Birth &amp; Address</label>
                  <input
                    defaultValue="14-05-1984 · Thane West, MH"
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] px-3 py-2"
                  />
                </div>
              </div>
            )}

            {service === 'kyc' && (
              <div className="text-xs space-y-2">
                <label className="font-semibold text-[#12294D]">12-Digit Aadhaar Number</label>
                <input
                  value={gstinOrId}
                  onChange={(e) => setGstinOrId(e.target.value)}
                  className="w-full rounded-xl border border-[#D5DCE6] px-3.5 py-2.5 font-mono text-base font-bold"
                />
                <p className="text-[#5A6675]">
                  Triggers Aadhaar OTP followed by simulated DigiLocker consent approval (Slide 11).
                </p>
              </div>
            )}

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(1)}
                className="rounded-xl border border-[#D5DCE6] px-4 py-2 text-xs font-semibold text-[#5A6675]"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2B62C9] px-5 py-2.5 text-xs font-bold text-white"
              >
                Proceed to Subject Consent
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Mandatory Subject Permission / OTP / DigiLocker */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-[#B6E0D8] bg-[#E6F4F1] p-4 text-xs text-[#0B7A69]">
              <Lock className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <strong>Always Kept (Slide 12 Invariant):</strong> The business/person being checked ({entityName}) must grant their own OTP, secure login, or DigiLocker consent here. ULI access never replaces subject consent.
              </div>
            </div>

            <div className="rounded-xl border border-[#D5DCE6] bg-[#F8FAFC] p-4 space-y-3 text-xs">
              <div className="font-bold text-[#12294D] flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#2B62C9]" />
                {service === 'kyc'
                  ? 'Aadhaar OTP & DigiLocker Consent Approval'
                  : service === 'itr'
                  ? 'Secure ITR Portal Verification Link'
                  : 'Subject Mobile / GST Portal OTP Verification'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[#5A6675]">Subject Verification OTP (Demo pre-filled)</label>
                  <input
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D5DCE6] bg-white px-3.5 py-2 font-mono text-base font-bold tracking-widest"
                  />
                </div>
                {service === 'kyc' && (
                  <label className="flex items-center gap-2 rounded-xl border border-[#D5DCE6] bg-white px-3 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={digiLockerConsent}
                      onChange={(e) => setDigiLockerConsent(e.target.checked)}
                    />
                    <span>Approve DigiLocker Aadhaar &amp; PAN pull consent</span>
                  </label>
                )}
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(2)}
                className="rounded-xl border border-[#D5DCE6] px-4 py-2 text-xs font-semibold text-[#5A6675]"
              >
                Back
              </button>
              <button
                onClick={executeProcessing}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B7A69] px-5 py-2.5 text-xs font-bold text-white"
              >
                <CheckCircle2 className="h-4 w-4" />
                Verify Consent &amp; Generate Report
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Processing */}
        {step === 4 && (
          <div className="py-10 text-center space-y-3">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#EAF0FC] border-t-[#2B62C9]" />
            <div className="text-sm font-extrabold text-[#12294D]">
              Processing {svcMeta.shortName} Underwriting Check...
            </div>
            <p className="text-xs text-[#5A6675]">
              Fetching verified records, computing ratios, and syncing summary status to ULI Event Bus.
            </p>
          </div>
        )}
      </div>

      <PaymentGatewayModal
        open={payModalOpen}
        productLabel={`CRISP ${svcMeta.shortName} Single Check (${entityName})`}
        baseAmountInr={svcMeta.basePriceInr}
        onClose={() => setPayModalOpen(false)}
        onComplete={({ method, shouldFail }) => {
          const res = processPaymentOrder({
            productLabel: `CRISP ${svcMeta.shortName} Check`,
            baseAmountInr: svcMeta.basePriceInr,
            method,
            shouldFail,
          });
          setPayModalOpen(false);
          if (res.ok) {
            setPaidDirect(true);
            setStep(2);
          }
        }}
      />
    </div>
  );
};
