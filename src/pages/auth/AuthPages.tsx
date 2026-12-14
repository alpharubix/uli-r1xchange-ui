import React, { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Landmark,
  LogOut,
  Smartphone,
} from 'lucide-react';
import { useEcosystem } from '../../context/EcosystemContext';
import { SupplyChainRole } from '../../types/ecosystem';
import { OtpVerificationModal } from '../../components/shared/OtpVerificationModal';
import { ProductMotionPreview } from '../../components/landing/ProductMotionPreview';
import uliIcon from '../../assets/ULI_icon.svg';

export const AuthLoginPage: React.FC = () => {
  const { signInDemo, signOut, linkExistingCrispAccount, state } = useEcosystem();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const emailInputRef = useRef<HTMLInputElement>(null);

  const [authMode, setAuthMode] = useState<'signin' | 'link_crisp'>('signin');
  const [loginMethod, setLoginMethod] = useState<'otp' | 'password'>('otp');
  const [email, setEmail] = useState(state.company.verifiedEmail);
  const [credential, setCredential] = useState('482910');
  const [crispEmail, setCrispEmail] = useState('amit.mehta@mehtahealth.in');
  const [otpOpen, setOtpOpen] = useState(false);
  const [signedInCard, setSignedInCard] = useState(searchParams.get('signedIn') === '1');

  const focusSignIn = () => {
    setAuthMode('signin');
    emailInputRef.current?.focus();
    emailInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen bg-white text-[#1B2433]">
      {/* Clean Customer-Facing Header */}
      <header className="sticky top-0 z-20 border-b border-[#E6ECF4] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 h-16">
          <div
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <img
              src={uliIcon}
              alt="ULI Logo"
              className="h-9 w-9 shrink-0 rounded-lg"
            />
            <div>
              <div className="text-base font-extrabold tracking-tight text-[#0F2744] leading-none">
                ULI
              </div>
              <div className="mt-0.5 text-[9px] font-semibold tracking-[0.16em] uppercase text-[#5A6675]">
                Unified Lending Interface
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#374659]">
            <a href="#products" className="inline-flex items-center gap-1 hover:text-[#0F2744]">
              Products <ChevronDown className="h-3.5 w-3.5 opacity-60" />
            </a>
            <a href="#what-is-uli" className="hover:text-[#0F2744]">
              What is ULI
            </a>
            <a href="#how-it-works" className="hover:text-[#0F2744]">
              How it works
            </a>
          </nav>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={focusSignIn}
              className="text-[13px] font-semibold text-[#0F2744] hover:text-[#2B62C9]"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => navigate('/auth/signup')}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F2744] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#193A63] transition-colors"
            >
              Sign up
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section: What ULI Means + Simple Sign-In Module */}
      <section
        id="what-is-uli"
        className="border-b border-[#EEF2F7] bg-gradient-to-b from-white via-white to-[#F7FAFD]"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 lg:grid-cols-12 gap-10 px-4 sm:px-6 py-12 lg:py-16 items-center">
          {/* Left: Clear Explanation of ULI */}
          <div className="lg:col-span-7 space-y-5">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1D4E89]">
              Unified Lending Interface
            </div>

            <h1 className="text-4xl sm:text-[46px] font-light tracking-[-0.02em] leading-[1.15] text-[#0F2744]">
              One platform.
              <br />
              3 ways to optimize business credit.
            </h1>

            <p className="text-[15px] leading-relaxed text-[#5A6675] max-w-xl">
              <strong>ULI (Unified Lending Interface)</strong> brings your business accounting, customer credit checks, and automated invoice payments into one connected home. Sign in once with your business profile to manage customers, verify creditworthiness, and collect payments smoothly—while keeping your financial records private and secure.
            </p>

            <div className="pt-3 grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-[#E6ECF4]">
              <div>
                <div className="text-xs font-bold text-[#0F2744]">One Login</div>
                <p className="mt-1 text-xs text-[#5A6675] leading-relaxed">
                  Use a single account across OCEN Logic, CRISP, and GiroSafe with no extra passwords.
                </p>
              </div>
              <div>
                <div className="text-xs font-bold text-[#0F2744]">Simple Billing</div>
                <p className="mt-1 text-xs text-[#5A6675] leading-relaxed">
                  Manage plans, report credits, and monthly invoices from one clear billing view.
                </p>
              </div>
              <div>
                <div className="text-xs font-bold text-[#0F2744]">Built Around Consent</div>
                <p className="mt-1 text-xs text-[#5A6675] leading-relaxed">
                  Information moves between tools only when your business and buyer approve it.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Clean, Normal Customer Sign-In Module */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-[0_8px_30px_rgba(15,39,68,0.06)]">
              {signedInCard ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between border-b border-[#EEF2F7] pb-3.5">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B7A69]">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Signed in with ULI</span>
                      </div>
                      <h2 className="mt-1 text-lg font-medium text-[#0F2744]">
                        {state.company.name}
                      </h2>
                      <p className="text-xs text-[#5A6675]">{email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        signOut();
                        setSignedInCard(false);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#5A6675] hover:text-[#B3261E]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  </div>

                  <div className="text-xs font-medium text-[#374659]">
                    Choose a product to open:
                  </div>

                  <div className="space-y-2.5">
                    <a
                      href="https://ocen-logic-ui.vercel.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-between rounded-lg bg-[#E6F4F1] px-4 py-2.5 text-xs font-semibold text-[#0B7A69] hover:bg-[#d7ece8] transition-colors"
                    >
                      <span>Open OCEN Logic</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href="https://checkcrisp.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-between rounded-lg bg-[#EAF0FC] px-4 py-2.5 text-xs font-semibold text-[#2B62C9] hover:bg-[#dce7fb] transition-colors"
                    >
                      <span>Open CRISP</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => navigate('/girosafe/dashboard')}
                      className="w-full inline-flex items-center justify-between rounded-lg bg-[#FEF3E7] px-4 py-2.5 text-xs font-semibold text-[#B4530A] hover:bg-[#fce6ce] transition-colors"
                    >
                      <span>Open GiroSafe</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between border-b border-[#EEF2F7] pb-3.5">
                    <div>
                      <h2 className="text-lg font-medium text-[#0F2744]">
                        {authMode === 'signin' ? 'Sign in to ULI' : 'Link CRISP account'}
                      </h2>
                      <p className="text-xs text-[#5A6675]">
                        {authMode === 'signin'
                          ? 'Access your workspace and connected products'
                          : 'Bring your existing CRISP reports into ULI'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAuthMode(authMode === 'signin' ? 'link_crisp' : 'signin')}
                      className="text-xs font-medium text-[#2B62C9] hover:underline"
                    >
                      {authMode === 'signin' ? 'Link CRISP?' : '← Back'}
                    </button>
                  </div>

                  {authMode === 'signin' ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        signInDemo(email);
                        setSignedInCard(true);
                      }}
                      className="mt-5 space-y-4"
                    >
                      <div>
                        <label className="block text-xs font-medium text-[#374659]">
                          Work Email or Mobile Number
                        </label>
                        <input
                          ref={emailInputRef}
                          type="text"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@company.com"
                          className="mt-1.5 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2.5 text-sm text-[#0F2744] focus:border-[#0F2744] focus:outline-none"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-medium text-[#374659]">
                            {loginMethod === 'otp' ? 'Verification Code (OTP)' : 'Password'}
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const next = loginMethod === 'otp' ? 'password' : 'otp';
                              setLoginMethod(next);
                              setCredential(next === 'otp' ? '482910' : '••••••••••••');
                            }}
                            className="text-[11px] font-medium text-[#2B62C9] hover:underline"
                          >
                            {loginMethod === 'otp' ? 'Use password' : 'Use OTP'}
                          </button>
                        </div>
                        <input
                          type={loginMethod === 'password' ? 'password' : 'text'}
                          required
                          value={credential}
                          onChange={(e) => setCredential(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2.5 text-sm text-[#0F2744] focus:border-[#0F2744] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F2744] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#193A63] transition-colors"
                      >
                        <span>Sign in</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>

                      <div className="flex items-center justify-between text-xs pt-2 border-t border-[#EEF2F7]">
                        <span className="text-[#5A6675]">New to ULI?</span>
                        <button
                          type="button"
                          onClick={() => navigate('/auth/signup')}
                          className="font-semibold text-[#0B7A69] hover:underline"
                        >
                          Create business account →
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="mt-5 space-y-4">
                      <p className="text-xs text-[#5A6675] leading-relaxed">
                        Already use CRISP? Verify your registered email with a one-time code to connect your past reports to ULI.
                      </p>
                      <div>
                        <label className="block text-xs font-medium text-[#374659]">
                          CRISP Registered Email
                        </label>
                        <input
                          type="email"
                          value={crispEmail}
                          onChange={(e) => setCrispEmail(e.target.value)}
                          className="mt-1.5 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2.5 text-sm focus:border-[#2B62C9] focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setOtpOpen(true)}
                        className="w-full rounded-lg bg-[#2B62C9] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2250A8]"
                      >
                        Verify Email &amp; Link
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Three Products Section */}
      <section id="products" className="bg-[#F8FAFD] py-14 border-b border-[#EEF2F7]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          {/* Editorial Split Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-6">
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1D4E89]">
                Our 3 Products
              </div>
              <h2 className="mt-2 text-3xl sm:text-[38px] font-light tracking-[-0.02em] leading-[1.15] text-[#0F2744]">
                Choose your product.
                <br />
                Start where you need it.
              </h2>
            </div>
            <div className="lg:col-span-6 lg:pl-8">
              <p className="text-sm leading-relaxed text-[#5A6675]">
                Each product solves a core part of B2B sales and credit—whether you need organized customer ledgers, fast credit verification, or dependable invoice collection.
              </p>
            </div>
          </div>

          {/* 3 Clean Customer-Facing Product Cards with Direct Redirect Links */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* OCEN Logic */}
            <div className="rounded-2xl border border-[#E5EAF2] bg-white p-7 flex flex-col justify-between transition-all hover:shadow-[0_12px_32px_rgba(15,39,68,0.06)]">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#0B7A69]">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0B7A69]">
                    Business ERP
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-light tracking-tight text-[#0F2744]">
                  OCEN Logic
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5A6675]">
                  Organize your customer accounts, contacts, deals, support tickets, and accounting ledgers in one system. Sync your Tally books automatically to bring in customer balances without duplicate entries.
                </p>

                <div className="mt-5">
                  <ProductMotionPreview product="ocen" />
                </div>

                <ul className="mt-4 space-y-1.5 text-xs text-[#374659]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A69] shrink-0" />
                    <span>Automatic customer list from Tally</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A69] shrink-0" />
                    <span>Accounts, Contacts, Deals &amp; Tickets</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A69] shrink-0" />
                    <span>Credit limit tracking per customer</span>
                  </li>
                </ul>
              </div>

              <div className="mt-7 pt-4 border-t border-[#EEF2F7]">
                <a
                  href="https://ocen-logic-ui.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-between rounded-lg bg-[#E6F4F1] px-4 py-2.5 text-xs font-semibold text-[#0B7A69] hover:bg-[#d7ece8] transition-colors"
                >
                  <span>Go to OCEN Logic</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* CRISP */}
            <div className="rounded-2xl border border-[#E5EAF2] bg-white p-7 flex flex-col justify-between transition-all hover:shadow-[0_12px_32px_rgba(15,39,68,0.06)]">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF0FC] text-[#2B62C9]">
                    <FileCheck2 className="h-5 w-5" />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2B62C9]">
                    Credit Intelligence
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-light tracking-tight text-[#0F2744]">
                  CRISP
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5A6675]">
                  Check a customer&apos;s financial strength before giving credit. Run verified bank statement, GST, income tax return, CIBIL credit bureau, and identity checks in minutes with customer approval.
                </p>

                <div className="mt-5">
                  <ProductMotionPreview product="crisp" />
                </div>

                <ul className="mt-4 space-y-1.5 text-xs text-[#374659]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#2B62C9] shrink-0" />
                    <span>Bank Statement, GST, ITR &amp; CIBIL reports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#2B62C9] shrink-0" />
                    <span>Aadhaar &amp; PAN verification via DigiLocker</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#2B62C9] shrink-0" />
                    <span>Save, Rectify &amp; Access Money workflows</span>
                  </li>
                </ul>
              </div>

              <div className="mt-7 pt-4 border-t border-[#EEF2F7]">
                <a
                  href="https://checkcrisp.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-between rounded-lg bg-[#EAF0FC] px-4 py-2.5 text-xs font-semibold text-[#2B62C9] hover:bg-[#dce7fb] transition-colors"
                >
                  <span>Go to CRISP</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {/* GiroSafe */}
            <div className="rounded-2xl border border-[#E5EAF2] bg-white p-7 flex flex-col justify-between transition-all hover:shadow-[0_12px_32px_rgba(15,39,68,0.06)]">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF3E7] text-[#B4530A]">
                    <Landmark className="h-5 w-5" />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B4530A]">
                    Invoice Collection
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-light tracking-tight text-[#0F2744]">
                  GiroSafe
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5A6675]">
                  Collect invoice payments automatically on the due date through approved bank mandates. Buyers can accept, reschedule, split, or raise an issue beforehand, and receipts update automatically.
                </p>

                <div className="mt-5">
                  <ProductMotionPreview product="girosafe" />
                </div>

                <ul className="mt-4 space-y-1.5 text-xs text-[#374659]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#B4530A] shrink-0" />
                    <span>Open &amp; invoice-level bank mandates</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#B4530A] shrink-0" />
                    <span>Flexible buyer scheduling &amp; split payments</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#B4530A] shrink-0" />
                    <span>Automatic payment receipts back to Tally</span>
                  </li>
                </ul>
              </div>

              <div className="mt-7 pt-4 border-t border-[#EEF2F7]">
                <button
                  onClick={() => {
                    signInDemo();
                    navigate('https://girosafe.com/');
                  }}
                  className="w-full inline-flex items-center justify-between rounded-lg bg-[#FEF3E7] px-4 py-2.5 text-xs font-semibold text-[#B4530A] hover:bg-[#fce6ce] transition-colors"
                >
                  <span>Go to GiroSafe</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How ULI Works Together */}
      <section id="how-it-works" className="bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-6">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1D4E89]">
              How It Works Together
            </div>
            <h3 className="mt-1 text-2xl font-light text-[#0F2744]">
              From customer onboarding to timely collection
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 border border-[#E6ECF4] rounded-2xl p-6 sm:p-8 bg-[#FCFDFF]">
            {[
              {
                step: '01 · ULI',
                title: 'Create one profile',
                desc: 'Verify your business details once and turn on the tools your team needs.',
              },
              {
                step: '02 · OCEN Logic',
                title: 'Bring in customers',
                desc: 'Sync Tally records or import customer lists so balances are always up to date.',
              },
              {
                step: '03 · CRISP',
                title: 'Check credit',
                desc: 'Review verified financial and bureau reports before setting customer credit limits.',
              },
              {
                step: '04 · GiroSafe',
                title: 'Collect on time',
                desc: 'Set up buyer bank mandates and automatically collect invoices on their due dates.',
              },
            ].map((item) => (
              <div key={item.step} className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#2B62C9]">
                  {item.step}
                </div>
                <div className="text-sm font-semibold text-[#0F2744]">{item.title}</div>
                <p className="text-xs leading-relaxed text-[#5A6675]">{item.desc}</p>
              </div>
            ))}
          </div>

          <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF2F7] pt-6 text-xs text-[#5A6675]">
            <div>© 2026 <a href="https://r1xchange.com" target="_blank" rel="noopener noreferrer" className="text-[#002794] hover:underline">R1Xchange</a> · Unified Lending Interface</div>
            <div className="flex items-center gap-5">
              <a
                href="https://ocen-logic-ui.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0F2744]"
              >
                OCEN Logic
              </a>
              <a
                href="https://checkcrisp.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0F2744]"
              >
                CRISP
              </a>
              <button
                onClick={() => {
                  signInDemo();
                  navigate('/girosafe/dashboard');
                }}
                className="hover:text-[#0F2744]"
              >
                GiroSafe
              </button>
            </div>
          </footer>
        </div>
      </section>

      <OtpVerificationModal
        open={otpOpen}
        title="Verify CRISP Account Email"
        subtitle="Confirm email ownership to link your existing reports"
        targetLabel={crispEmail}
        accentColor="#2B62C9"
        onClose={() => setOtpOpen(false)}
        onVerify={() => {
          setOtpOpen(false);
          linkExistingCrispAccount(crispEmail);
          signInDemo(crispEmail);
          setSignedInCard(true);
        }}
      />
    </div>
  );
};

export const AuthSignUpPage: React.FC = () => {
  const { completeSignUp } = useEcosystem();
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [contactName, setContactName] = useState('Ananya Kulkarni');
  const [companyName, setCompanyName] = useState('Sahyadri Pharma Distributors');
  const [phone, setPhone] = useState('+91 98210 44120');
  const [email, setEmail] = useState('ananya@sahyadripharma.in');
  const [phoneOtp, setPhoneOtp] = useState('482910');
  const [emailOtp, setEmailOtp] = useState('731204');
  const [pan, setPan] = useState('AABCS7741K');
  const [gstin, setGstin] = useState('27AABCS7741K1Z8');
  const [role, setRole] = useState<SupplyChainRole>('reseller');

  const finishOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    completeSignUp({ contactName, companyName, phone, email, pan, gstin, role });
    navigate('/?signedIn=1');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFD] p-4 lg:p-8">
      <div className="w-full max-w-2xl rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={uliIcon} alt="ULI Logo" className="h-10 w-10 shrink-0 rounded-xl" />
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2B62C9]">
                Create ULI Account
              </span>
              <h1 className="text-2xl font-light text-[#0F2744]">
                Sign up once, then turn on only the products you need
              </h1>
            </div>
          </div>
          <button
            onClick={() => navigate('/')}
            className="text-xs font-semibold text-[#5A6675] hover:text-[#0F2744]"
          >
            Back to Home
          </button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {[
            { n: 1, label: '1. Account Details' },
            { n: 2, label: '2. Phone & Email OTP' },
            { n: 3, label: '3. Business Profile' },
          ].map((s) => (
            <div
              key={s.n}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                step === s.n
                  ? 'border-[#0F2744] bg-[#F2F6FB] text-[#0F2744]'
                  : step > s.n
                  ? 'border-[#B6E0D8] bg-[#E6F4F1] text-[#0B7A69]'
                  : 'border-[#E2E8F0] bg-[#F8FAFD] text-[#5A6675]'
              }`}
            >
              {s.label}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#0F2744]">Full Name</label>
                <input
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0F2744]">Company Name</label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0F2744]">Mobile Phone</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0F2744]">Work Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F2744] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Continue to Verification
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2 rounded-xl bg-[#F2F6FB] p-3 text-xs text-[#0F2744]">
              <Smartphone className="h-4 w-4 shrink-0" />
              <span>Enter the verification codes sent to your phone and email.</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#0F2744]">
                  Phone Code ({phone})
                </label>
                <input
                  value={phoneOtp}
                  onChange={(e) => setPhoneOtp(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2 font-mono text-base font-bold tracking-widest"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0F2744]">
                  Email Code ({email})
                </label>
                <input
                  value={emailOtp}
                  onChange={(e) => setEmailOtp(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2 font-mono text-base font-bold tracking-widest"
                />
              </div>
            </div>
            <div className="flex justify-between pt-2">
              <button
                onClick={() => setStep(1)}
                className="rounded-lg border border-[#D8E1EC] px-4 py-2 text-xs font-semibold text-[#5A6675]"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F2744] px-5 py-2.5 text-xs font-semibold text-white"
              >
                <CheckCircle2 className="h-4 w-4" />
                Verify &amp; Continue
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={finishOnboarding} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#0F2744]">Business PAN</label>
                <input
                  value={pan}
                  onChange={(e) => setPan(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2 font-mono text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0F2744]">15-Digit GSTIN</label>
                <input
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#D8E1EC] px-3.5 py-2 font-mono text-sm uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0F2744]">Business Role</label>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    { id: 'manufacturer', title: 'Manufacturer', desc: 'Produces the goods' },
                    {
                      id: 'reseller',
                      title: 'Reseller / Distributor',
                      desc: 'Buys & sells on credit',
                    },
                    { id: 'retailer', title: 'Retailer', desc: 'Sells to end customers' },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      role === r.id
                        ? 'border-[#0F2744] bg-[#F2F6FB] text-[#0F2744]'
                        : 'border-[#E2E8F0] bg-white text-[#5A6675]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <Building2 className="h-3.5 w-3.5" />
                      <span>{r.title}</span>
                    </div>
                    <div className="mt-1 text-[11px] opacity-80">{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-lg border border-[#D8E1EC] px-4 py-2 text-xs font-semibold text-[#5A6675]"
              >
                Back
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B7A69] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Save &amp; Choose Plans →
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
