import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createInitialState,
  CRISP_PRICING,
  EcosystemStateData,
  PERSONA_PRESETS,
} from '../data/seedData';
import {
  CollectionInvoice,
  CrispReport,
  CrispServiceType,
  CustomerAccount,
  DealRecord,
  EntryMode,
  EventBusMessage,
  GiroSafeSellerKYC,
  PaymentOrder,
  PersonaId,
  ProductId,
  SubscriptionLifecycle,
  SupplyChainRole,
  TicketRecord,
} from '../types/ecosystem';
import { computeTPlusOneDate, nowTimeLabel } from '../utils/formatters';

const STORAGE_KEY = 'r1xchange_uli_prototype_v1';

interface ToastNotice {
  id: string;
  title: string;
  message: string;
  tone: 'emerald' | 'amber' | 'crimson' | 'navy';
}

interface EcosystemContextValue {
  state: EcosystemStateData;
  activePersona: PersonaId;
  entryMode: EntryMode;
  isAuthenticated: boolean;
  inspectorOpen: boolean;
  tourOpen: boolean;
  tourStep: number;
  toast: ToastNotice | null;

  setEntryMode: (mode: EntryMode) => void;
  setInspectorOpen: (open: boolean) => void;
  setTourOpen: (open: boolean) => void;
  setTourStep: (step: number) => void;
  dismissToast: () => void;
  notify: (title: string, message: string, tone?: ToastNotice['tone']) => void;

  switchPersona: (persona: PersonaId) => void;
  signOut: () => void;
  signInDemo: (email?: string) => void;
  completeSignUp: (payload: {
    contactName: string;
    companyName: string;
    phone: string;
    email: string;
    pan: string;
    gstin: string;
    role: SupplyChainRole;
  }) => void;
  linkExistingCrispAccount: (email: string) => void;
  resetDemoState: () => void;

  // ULI Billing & Governance
  processPaymentOrder: (params: {
    productLabel: string;
    baseAmountInr: number;
    method: PaymentOrder['method'];
    shouldFail?: boolean;
    failureReason?: string;
    activateProduct?: ProductId;
    addCrispCredits?: number;
    retryOrderId?: string;
  }) => { ok: boolean; order: PaymentOrder };
  replayOrderWebhook: (orderId: string) => string;
  setProductLifecycle: (product: ProductId, lifecycle: SubscriptionLifecycle) => void;
  toggleConsent: (consentId: string) => void;

  // OCEN Logic ERP & Tally
  createAccount: (input: {
    name: string;
    gstin?: string;
    phone: string;
    email: string;
    city: string;
    outstandingBalanceInr: number;
    approvedCreditLimitInr: number;
    tallyGroup?: CustomerAccount['tallyGroup'];
  }) => { ok: boolean; error?: string; account?: CustomerAccount };
  updateCreditLimit: (accountId: string, newLimitInr: number) => void;
  runTallySync: (addFreshInvoice?: boolean) => void;
  resolveTallyCandidate: (candidateId: string, action: 'linked' | 'created' | 'ignored') => void;
  bulkImportAccounts: (
    rows: Array<{ name: string; gstin: string; phone: string; email: string; balanceInr: number }>
  ) => number;
  addDeal: (deal: Omit<DealRecord, 'id'>) => void;
  advanceDealStage: (dealId: string) => void;
  addTicket: (ticket: Omit<TicketRecord, 'id' | 'createdAt'>) => void;
  resolveTicket: (ticketId: string) => void;

  // CRISP Underwriting
  runCrispReport: (params: {
    service: CrispServiceType;
    entityName: string;
    gstinOrId: string;
    accountId?: string;
    consentMethod: string;
    useUliCredit: boolean;
    simulateTimeout?: boolean;
  }) => { ok: boolean; report?: CrispReport; error?: string };
  retryCrispReport: (reportId: string) => void;
  pushCrispSummaryToOcen: (reportId: string) => void;

  // GiroSafe & GIROPie
  submitSellerKyc: (kyc: Omit<GiroSafeSellerKYC, 'status' | 'submittedAt' | 'registrationNo'>) => void;
  fastForwardSellerKyc: () => void;
  createMandateInvite: (params: {
    accountId: string;
    type: 'open' | 'invoice';
    limitInr: number;
    invoiceNo?: string;
  }) => { token: string };
  approveMandateAsBuyer: (token: string, bankName: string) => string | null;
  buyerControlInvoice: (
    invoiceId: string,
    action: 'accept' | 'delay' | 'split' | 'dispute',
    payload?: { newDate?: string; disputeReason?: string }
  ) => void;
  queueInvoiceForCollection: (invoiceId: string) => void;
  runDailyGiroPieBatch: () => number;
  simulateSettlementResult: (
    invoiceId: string,
    outcome: 'success' | 'failed' | 'inquiry',
    reason?: string
  ) => void;
}

const EcosystemContext = createContext<EcosystemContextValue | null>(null);

interface StoredPayload {
  activePersona: PersonaId;
  entryMode: EntryMode;
  isAuthenticated: boolean;
  state: EcosystemStateData;
}

export const EcosystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const loadInitial = (): StoredPayload => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredPayload;
        if (parsed?.state?.company?.id && parsed?.state?.invoices?.length) {
          return parsed;
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return {
      activePersona: 'distributor',
      entryMode: 'uli',
      isAuthenticated: true,
      state: createInitialState('distributor'),
    };
  };

  const initial = loadInitial();
  const [activePersona, setActivePersona] = useState<PersonaId>(initial.activePersona);
  const [entryMode, setEntryMode] = useState<EntryMode>(initial.entryMode);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(initial.isAuthenticated);
  const [state, setState] = useState<EcosystemStateData>(initial.state);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ activePersona, entryMode, isAuthenticated, state })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [activePersona, entryMode, isAuthenticated, state]);

  const notify = (title: string, message: string, tone: ToastNotice['tone'] = 'navy') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToast({ id, title, message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 5200);
  };

  const dismissToast = () => setToast(null);

  const makeEvent = (
    source: EventBusMessage['source'],
    target: string,
    eventType: string,
    summary: string,
    payload: Record<string, unknown>,
    status: EventBusMessage['status'] = 'delivered'
  ): EventBusMessage => ({
    id: `EVT-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
    timestamp: nowTimeLabel(),
    source,
    target,
    eventType,
    summary,
    payloadPreview: JSON.stringify(payload),
    status,
  });

  const switchPersona = (persona: PersonaId) => {
    const fresh = createInitialState(persona);
    setActivePersona(persona);
    setIsAuthenticated(true);
    setState(fresh);
    if (persona === 'legacy_crisp') {
      setEntryMode('standalone');
    } else if (persona === 'distributor' || persona === 'r1x_ops') {
      setEntryMode('uli');
    }
    notify(
      `Switched to ${PERSONA_PRESETS[persona].label}`,
      PERSONA_PRESETS[persona].description,
      'navy'
    );
  };

  const resetDemoState = () => {
    const fresh = createInitialState(activePersona);
    setState(fresh);
    setIsAuthenticated(true);
    setTourStep(0);
    notify('Demo State Reset', 'All mock records, mandates, and event logs restored.', 'emerald');
  };

  const signOut = () => {
    setIsAuthenticated(false);
    notify('Signed Out', 'Session closed. Choose a persona or sign up to continue.', 'navy');
  };

  const signInDemo = (email?: string) => {
    setIsAuthenticated(true);
    if (email) {
      setState((prev) => ({
        ...prev,
        events: [
          makeEvent('uli', 'All Active Products', 'SSO_SIGN_IN', `Authenticated ${email} via ULI SSO`, {
            email,
          }),
          ...prev.events,
        ],
      }));
    }
    notify('Authenticated via ULI SSO', 'Single session active across connected portals.', 'emerald');
  };

  const completeSignUp: EcosystemContextValue['completeSignUp'] = (payload) => {
    const fresh = createInitialState('distributor');
    fresh.company = {
      id: `COMP-${Math.floor(1000 + Math.random() * 8999)}`,
      name: payload.companyName,
      pan: payload.pan.toUpperCase(),
      gstin: payload.gstin.toUpperCase(),
      role: payload.role,
      contactName: payload.contactName,
      verifiedEmail: payload.email,
      verifiedPhone: payload.phone,
      city: 'Mumbai, Maharashtra',
      crispAccountLinked: false,
    };
    fresh.entitlements = fresh.entitlements.map((e) => ({
      ...e,
      lifecycle: 'closed',
      reportCredits: e.product === 'crisp' ? 0 : undefined,
    }));
    fresh.events = [
      makeEvent(
        'uli',
        'Auth & Profile Core',
        'COMPANY_ONBOARDED',
        `New tenant ${payload.companyName} verified phone/email OTP & GSTIN`,
        { gstin: payload.gstin, role: payload.role }
      ),
      ...fresh.events,
    ];
    setState(fresh);
    setIsAuthenticated(true);
    setEntryMode('uli');
    notify(
      'Business Profile Created',
      'Now activate OCEN Logic, CRISP credits, or GiroSafe in Plans & Checkout.',
      'emerald'
    );
  };

  const linkExistingCrispAccount = (email: string) => {
    setState((prev) => ({
      ...prev,
      company: {
        ...prev.company,
        crispLinkedEmail: email,
        crispAccountLinked: true,
      },
      events: [
        makeEvent(
          'uli',
          'CRISP Core',
          'CRISP_ACCOUNT_LINKED',
          `Merged existing CheckCRISP.com history for ${email} via verified OTP`,
          { email }
        ),
        ...prev.events,
      ],
    }));
    notify(
      'Existing CRISP Account Linked',
      `Historical reports and credits for ${email} are now accessible inside ULI.`,
      'emerald'
    );
  };

  const processPaymentOrder: EcosystemContextValue['processPaymentOrder'] = ({
    productLabel,
    baseAmountInr,
    method,
    shouldFail = false,
    failureReason = 'Bank gateway declined transaction (Insufficient limit / 3DS timeout)',
    activateProduct,
    addCrispCredits,
    retryOrderId,
  }) => {
    const gstAmountInr = Math.round(baseAmountInr * 0.18);
    const totalAmountInr = baseAmountInr + gstAmountInr;
    const orderId = retryOrderId || `ORD-${Math.floor(1000 + Math.random() * 8999)}`;
    const newOrder: PaymentOrder = {
      id: orderId,
      createdAt: `2026-12-14 ${nowTimeLabel().slice(0, 5)}`,
      productLabel,
      baseAmountInr,
      gstAmountInr,
      totalAmountInr,
      method,
      status: shouldFail ? 'open_failed' : 'paid',
      failureReason: shouldFail ? failureReason : undefined,
      webhookIdempotencyKey: `wh_r1x_${orderId.toLowerCase()}_sig`,
      webhookCount: shouldFail ? 0 : 1,
      invoiceNo: shouldFail ? undefined : `R1X/26-27/${Math.floor(1000 + Math.random() * 8999)}`,
    };

    setState((prev) => {
      const filteredOrders = prev.orders.filter((o) => o.id !== orderId);
      const nextEntitlements = prev.entitlements.map((ent) => {
        if (!shouldFail && activateProduct && ent.product === activateProduct) {
          return {
            ...ent,
            lifecycle: 'active' as SubscriptionLifecycle,
            validUntil: '2027-01-14',
            reportCredits:
              ent.product === 'crisp'
                ? (ent.reportCredits || 0) + (addCrispCredits || 0)
                : ent.reportCredits,
          };
        }
        if (!shouldFail && !activateProduct && addCrispCredits && ent.product === 'crisp') {
          return {
            ...ent,
            lifecycle: 'active' as SubscriptionLifecycle,
            reportCredits: (ent.reportCredits || 0) + addCrispCredits,
          };
        }
        return ent;
      });

      const evt = shouldFail
        ? makeEvent(
            'payment_gateway',
            'ULI Billing',
            'PAYMENT_FAILED',
            `Order ${orderId} failed (${failureReason}); order remains Open for retry`,
            { orderId, totalAmountInr },
            'error'
          )
        : makeEvent(
            'payment_gateway',
            'ULI Billing → Product Access',
            'SIGNED_WEBHOOK_VERIFIED',
            `Server-to-server confirmation verified for ${orderId}; access provisioned`,
            { orderId, activateProduct, addCrispCredits, totalAmountInr }
          );

      return {
        ...prev,
        orders: [newOrder, ...filteredOrders],
        entitlements: nextEntitlements,
        events: [evt, ...prev.events],
      };
    });

    if (shouldFail) {
      notify('Payment Declined', `${failureReason}. Order ${orderId} remains open.`, 'crimson');
    } else {
      notify('Payment Confirmed via Signed Webhook', `${productLabel} is now active.`, 'emerald');
    }
    return { ok: !shouldFail, order: newOrder };
  };

  const replayOrderWebhook = (orderId: string): string => {
    let msg = '';
    setState((prev) => {
      const updated = prev.orders.map((o) => {
        if (o.id === orderId) {
          msg = `Idempotency check passed: key ${o.webhookIdempotencyKey} already applied (delivery #${
            o.webhookCount + 1
          }). No duplicate charge or duplicate credits issued.`;
          return { ...o, webhookCount: o.webhookCount + 1 };
        }
        return o;
      });
      return {
        ...prev,
        orders: updated,
        events: [
          makeEvent(
            'payment_gateway',
            'ULI API Gateway',
            'WEBHOOK_IDEMPOTENT_NOOP',
            msg || `Ignored duplicate webhook for ${orderId}`,
            { orderId },
            'warning'
          ),
          ...prev.events,
        ],
      };
    });
    notify('Duplicate Webhook Handled Safely', 'Idempotency key prevented double activation.', 'amber');
    return msg;
  };

  const setProductLifecycle = (product: ProductId, lifecycle: SubscriptionLifecycle) => {
    setState((prev) => ({
      ...prev,
      entitlements: prev.entitlements.map((e) => (e.product === product ? { ...e, lifecycle } : e)),
      events: [
        makeEvent(
          'uli',
          product,
          'ACCESS_LIFECYCLE_CHANGED',
          `Product ${product} transitioned to "${lifecycle}"`,
          { product, lifecycle },
          lifecycle === 'active' ? 'delivered' : 'warning'
        ),
        ...prev.events,
      ],
    }));
    notify(`Access State: ${lifecycle.replace(/_/g, ' ')}`, `Applied to ${product}.`, 'amber');
  };

  const toggleConsent = (consentId: string) => {
    setState((prev) => {
      const next = prev.consents.map((c) =>
        c.id === consentId
          ? { ...c, granted: !c.granted, updatedAt: `2026-12-14 ${nowTimeLabel().slice(0, 5)}` }
          : c
      );
      const changed = next.find((c) => c.id === consentId);
      return {
        ...prev,
        consents: next,
        events: [
          makeEvent(
            'uli',
            'Consent Vault',
            changed?.granted ? 'CONSENT_GRANTED' : 'CONSENT_REVOKED',
            `${changed?.title} -> ${changed?.granted ? 'Granted' : 'Revoked'}`,
            { consentId, granted: changed?.granted },
            changed?.granted ? 'delivered' : 'warning'
          ),
          ...prev.events,
        ],
      };
    });
  };

  const createAccount: EcosystemContextValue['createAccount'] = (input) => {
    const duplicate = state.accounts.find(
      (a) =>
        (input.gstin && a.gstin?.toUpperCase() === input.gstin.toUpperCase()) ||
        a.name.toLowerCase() === input.name.trim().toLowerCase()
    );
    if (duplicate) {
      return {
        ok: false,
        error: `Duplicate customer detected: "${duplicate.name}" (${duplicate.gstin || duplicate.phone}) already exists.`,
      };
    }
    const account: CustomerAccount = {
      id: `ACC-${Math.floor(100 + Math.random() * 899)}`,
      companyId: state.company.id,
      name: input.name.trim(),
      gstin: input.gstin?.toUpperCase() || undefined,
      pan: input.gstin ? input.gstin.slice(2, 12).toUpperCase() : undefined,
      phone: input.phone,
      email: input.email,
      city: input.city,
      tallyGroup: input.tallyGroup || 'Manual',
      outstandingBalanceInr: input.outstandingBalanceInr,
      approvedCreditLimitInr: input.approvedCreditLimitInr,
      overdueDays: 0,
      mandateRef: { type: 'open', limitInr: input.approvedCreditLimitInr, status: 'none' },
    };
    setState((prev) => ({
      ...prev,
      accounts: [account, ...prev.accounts],
      events: [
        makeEvent('ocen', 'Customer Master', 'ACCOUNT_CREATED', `Created ${account.name}`, {
          accountId: account.id,
          gstin: account.gstin,
        }),
        ...prev.events,
      ],
    }));
    notify('Account Created', `${account.name} added to OCEN Logic.`, 'emerald');
    return { ok: true, account };
  };

  const updateCreditLimit = (accountId: string, newLimitInr: number) => {
    setState((prev) => {
      const target = prev.accounts.find((a) => a.id === accountId);
      return {
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === accountId ? { ...a, approvedCreditLimitInr: newLimitInr } : a
        ),
        events: [
          makeEvent(
            'ocen',
            'GiroSafe & Account Master',
            'CREDIT_LIMIT_UPDATED',
            `Seller set credit limit for ${target?.name || accountId} to ₹${newLimitInr.toLocaleString('en-IN')}`,
            { accountId, newLimitInr }
          ),
          ...prev.events,
        ],
      };
    });
    notify('Credit Limit Updated', 'Limit saved on OCEN Logic account.', 'emerald');
  };

  const runTallySync = (addFreshInvoice = false) => {
    setState((prev) => {
      const nowLabel = `2026-12-14 ${nowTimeLabel().slice(0, 5)}`;
      const extraInv: CollectionInvoice[] = addFreshInvoice
        ? [
            {
              id: `INV-REC-${Date.now()}`,
              invoiceNumber: `INV-${Math.floor(2050 + Math.random() * 40)}`,
              accountId: 'ACC-1',
              buyerName: 'Sanjeevini Medicals',
              buyerPhone: '+91 98450 22911',
              amountInr: 29500,
              dueDate: '2026-12-14',
              status: 'scheduled',
              umrn: 'HDFC70291884120',
              tallyReceiptPosted: false,
              lastUpdatedNote: 'Delta-synced from Tally XML & matched to Open Mandate HDFC70291884120',
            },
          ]
        : [];
      return {
        ...prev,
        tallyLastSyncedAt: nowLabel,
        invoices: [...extraInv, ...prev.invoices],
        events: [
          makeEvent(
            'tally_client',
            'OCEN Logic → GiroSafe',
            'TALLY_DELTA_SYNC',
            addFreshInvoice
              ? 'Incremental Tally batch synced 1 new sales invoice & matched mandate'
              : 'Incremental Tally batch synced via Port 9000 XML/HTTP',
            { pairingCode: prev.tallyPairingCode, syncedAt: nowLabel }
          ),
          ...prev.events,
        ],
      };
    });
    notify('Tally Ledger Synced', 'Port 9000 delta batch processed and deduplicated.', 'emerald');
  };

  const resolveTallyCandidate = (
    candidateId: string,
    action: 'linked' | 'created' | 'ignored'
  ) => {
    setState((prev) => {
      const candidate = prev.tallyCandidates.find((c) => c.id === candidateId);
      if (!candidate) return prev;
      let nextAccounts = prev.accounts;
      if (action === 'linked' && candidate.matchedAccountId) {
        nextAccounts = prev.accounts.map((a) =>
          a.id === candidate.matchedAccountId
            ? {
                ...a,
                outstandingBalanceInr: a.outstandingBalanceInr + candidate.balanceInr,
                tallyLedgerName: `${a.tallyLedgerName || a.name} + ${candidate.ledgerName}`,
              }
            : a
        );
      } else if (action === 'created') {
        const newAcc: CustomerAccount = {
          id: `ACC-${Math.floor(200 + Math.random() * 799)}`,
          companyId: prev.company.id,
          name: candidate.ledgerName,
          gstin: candidate.gstin,
          phone: candidate.phone || '+91 98000 00000',
          email: 'accounts@customer.in',
          city: 'Pune, MH',
          tallyLedgerName: candidate.ledgerName,
          tallyGroup: 'Sundry Debtors',
          outstandingBalanceInr: candidate.balanceInr,
          approvedCreditLimitInr: 100000,
          overdueDays: 0,
          mandateRef: { type: 'open', limitInr: 100000, status: 'none' },
        };
        nextAccounts = [newAcc, ...prev.accounts];
      }
      return {
        ...prev,
        accounts: nextAccounts,
        tallyCandidates: prev.tallyCandidates.map((c) =>
          c.id === candidateId ? { ...c, resolved: true, resolutionAction: action } : c
        ),
        events: [
          makeEvent(
            'ocen',
            'Customer Master',
            'TALLY_REVIEW_RESOLVED',
            `User resolved "${candidate.ledgerName}" as ${action.toUpperCase()}`,
            { candidateId, action }
          ),
          ...prev.events,
        ],
      };
    });
    notify('Deduplication Decision Applied', `Ledger item marked as ${action}.`, 'emerald');
  };

  const bulkImportAccounts: EcosystemContextValue['bulkImportAccounts'] = (rows) => {
    const newOnes: CustomerAccount[] = rows.map((r, i) => ({
      id: `ACC-CSV-${Date.now().toString().slice(-4)}-${i}`,
      companyId: state.company.id,
      name: r.name,
      gstin: r.gstin.toUpperCase(),
      pan: r.gstin.slice(2, 12).toUpperCase(),
      phone: r.phone,
      email: r.email,
      city: 'Maharashtra',
      tallyGroup: 'CSV Import',
      outstandingBalanceInr: r.balanceInr,
      approvedCreditLimitInr: Math.max(100000, r.balanceInr * 2),
      overdueDays: 0,
      mandateRef: { type: 'open', limitInr: 100000, status: 'none' },
    }));
    setState((prev) => ({
      ...prev,
      accounts: [...newOnes, ...prev.accounts],
      events: [
        makeEvent('ocen', 'Customer Master', 'BULK_CSV_IMPORTED', `Imported ${newOnes.length} accounts`, {
          count: newOnes.length,
        }),
        ...prev.events,
      ],
    }));
    notify('Bulk Import Complete', `${newOnes.length} verified customer rows added.`, 'emerald');
    return newOnes.length;
  };

  const addDeal = (deal: Omit<DealRecord, 'id'>) => {
    setState((prev) => ({
      ...prev,
      deals: [{ ...deal, id: `DL-${Math.floor(10 + Math.random() * 89)}` }, ...prev.deals],
    }));
    notify('Deal Added', deal.title, 'emerald');
  };

  const advanceDealStage = (dealId: string) => {
    const order: DealRecord['stage'][] = ['Qualification', 'Credit Review', 'Approved', 'Invoiced'];
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) => {
        if (d.id !== dealId) return d;
        const idx = order.indexOf(d.stage);
        return { ...d, stage: order[Math.min(idx + 1, order.length - 1)] };
      }),
    }));
  };

  const addTicket = (ticket: Omit<TicketRecord, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      tickets: [
        {
          ...ticket,
          id: `TKT-${Math.floor(500 + Math.random() * 499)}`,
          createdAt: prev.simulationDate,
        },
        ...prev.tickets,
      ],
    }));
    notify('Ticket Created', ticket.subject, 'amber');
  };

  const resolveTicket = (ticketId: string) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => (t.id === ticketId ? { ...t, status: 'Resolved' } : t)),
    }));
    notify('Ticket Resolved', `Ticket ${ticketId} marked resolved.`, 'emerald');
  };

  const runCrispReport: EcosystemContextValue['runCrispReport'] = ({
    service,
    entityName,
    gstinOrId,
    accountId,
    consentMethod,
    useUliCredit,
    simulateTimeout = false,
  }) => {
    const crispEnt = state.entitlements.find((e) => e.product === 'crisp');
    const credits = crispEnt?.reportCredits || 0;
    const item = CRISP_PRICING.find((p) => p.service === service)!;
    if (useUliCredit && item.totalInr > 0 && credits <= 0) {
      return {
        ok: false,
        error: 'Zero ULI report credits remaining. Top up credits in ULI Billing or pay per report.',
      };
    }

    const refCode = `CRISP-${service.toUpperCase()}-${Math.floor(8900 + Math.random() * 999)}`;
    const report: CrispReport = {
      id: `REP-${Date.now()}`,
      refCode,
      service,
      entityName,
      gstinOrId,
      accountId,
      createdAt: state.simulationDate,
      status: simulateTimeout ? 'timed_out' : 'ready',
      consentMethod,
      subjectOtpVerified: true,
      riskBand: service === 'itr' && simulateTimeout ? 'Moderate' : 'Low',
      headlineMetric:
        service === 'bsa'
          ? '₹16.20L Avg Monthly Inflow · 0 Bounces'
          : service === 'gst'
          ? '12/12 GSTR-3B On-Time · ₹1.48 Cr Turnover'
          : service === 'itr'
          ? 'FY24-25 & FY25-26 Verified · PAT Margin 9.4%'
          : service === 'cibil'
          ? 'Bureau Score 774 · Zero Overdue Accounts'
          : 'Aadhaar & PAN Cryptographically Verified via DigiLocker',
      pushedToOcenLogic: Boolean(accountId) && !simulateTimeout,
      summaryText: simulateTimeout
        ? 'Provider session timed out during ITR fetch. No credit consumed; retry check.'
        : 'Automated underwriting checks passed with subject consent verified.',
      metrics: {
        avgMonthlyInflowInr: 1620000,
        avgEodBalanceInr: 345000,
        bounceCount: 0,
        emiObligationInr: 36000,
        gstComplianceScore: '12/12 On-Time',
        cibilScore: 774,
        overdueAccounts: 0,
        debtToEquity: '0.42x',
      },
    };

    setState((prev) => {
      const deductCredit = !simulateTimeout && useUliCredit && item.totalInr > 0;
      const nextEntitlements = prev.entitlements.map((e) =>
        e.product === 'crisp' && deductCredit
          ? { ...e, reportCredits: Math.max(0, (e.reportCredits || 0) - 1) }
          : e
      );
      const nextAccounts =
        !simulateTimeout && accountId
          ? prev.accounts.map((a) =>
              a.id === accountId
                ? {
                    ...a,
                    crispSummary: {
                      reportRefId: refCode,
                      service,
                      riskBand: report.riskBand,
                      scoreLabel: '79 / 100 · Consent Verified',
                      monthlyTurnoverInr: 1620000,
                      lastCheckedAt: prev.simulationDate,
                      consentVerified: true,
                    },
                  }
                : a
            )
          : prev.accounts;

      return {
        ...prev,
        entitlements: nextEntitlements,
        crispReports: [report, ...prev.crispReports],
        accounts: nextAccounts,
        events: [
          makeEvent(
            'crisp',
            accountId ? 'ULI Event Bus → OCEN Logic' : 'CRISP Standalone',
            simulateTimeout ? 'CRISP_CHECK_TIMED_OUT' : 'CRISP_REPORT_READY',
            simulateTimeout
              ? `${service.toUpperCase()} provider timed out for ${entityName}`
              : `${refCode} ready for ${entityName}; summary pushed to Account (raw data retained in CRISP)`,
            { refCode, service, subjectOtpVerified: true },
            simulateTimeout ? 'warning' : 'delivered'
          ),
          ...prev.events,
        ],
      };
    });

    notify(
      simulateTimeout ? 'Provider Timed Out' : `CRISP ${service.toUpperCase()} Report Ready`,
      simulateTimeout ? 'Click Try Again to re-fetch.' : `${refCode} generated with subject consent.`,
      simulateTimeout ? 'amber' : 'emerald'
    );
    return { ok: true, report };
  };

  const retryCrispReport = (reportId: string) => {
    setState((prev) => ({
      ...prev,
      crispReports: prev.crispReports.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status: 'ready',
              headlineMetric: 'FY24-25 & FY25-26 Verified · PAT Margin 9.4%',
              summaryText: 'Retry succeeded! Financial statements & tax ratios parsed cleanly.',
            }
          : r
      ),
      events: [
        makeEvent('crisp', 'CRISP Engine', 'CRISP_RETRY_SUCCEEDED', `Report ${reportId} completed`, {
          reportId,
        }),
        ...prev.events,
      ],
    }));
    notify('Retry Succeeded', 'ITR underwriting report is now ready.', 'emerald');
  };

  const pushCrispSummaryToOcen = (reportId: string) => {
    setState((prev) => {
      const rep = prev.crispReports.find((r) => r.id === reportId);
      if (!rep) return prev;
      return {
        ...prev,
        crispReports: prev.crispReports.map((r) =>
          r.id === reportId ? { ...r, pushedToOcenLogic: true } : r
        ),
        accounts: prev.accounts.map((a) =>
          a.id === rep.accountId || a.gstin === rep.gstinOrId
            ? {
                ...a,
                crispSummary: {
                  reportRefId: rep.refCode,
                  service: rep.service,
                  riskBand: rep.riskBand,
                  scoreLabel: `${rep.riskBand} Risk · ${rep.service.toUpperCase()} Verified`,
                  monthlyTurnoverInr: rep.metrics.avgMonthlyInflowInr,
                  lastCheckedAt: rep.createdAt,
                  consentVerified: true,
                },
              }
            : a
        ),
        events: [
          makeEvent(
            'crisp',
            'OCEN Logic',
            'CREDIT_SUMMARY_SYNCED',
            `Synced summary for ${rep.refCode} to OCEN Logic Account`,
            { refCode: rep.refCode }
          ),
          ...prev.events,
        ],
      };
    });
    notify('Synced to OCEN Logic', 'Credit risk summary badge updated on Customer Account.', 'emerald');
  };

  const submitSellerKyc: EcosystemContextValue['submitSellerKyc'] = (kyc) => {
    setState((prev) => ({
      ...prev,
      sellerKyc: {
        ...kyc,
        status: 'pending_verification',
        submittedAt: `2026-12-14 ${nowTimeLabel().slice(0, 5)}`,
      },
      events: [
        makeEvent(
          'girosafe',
          'GIROPie Server → Bank/NACH',
          'SELLER_KYC_SUBMITTED',
          `GiroSafe sent Seller KYC for ${kyc.pan} via GIROPie (24–48h verification SLA)`,
          { pan: kyc.pan, gstin: kyc.gstin },
          'warning'
        ),
        ...prev.events,
      ],
    }));
    notify('Seller KYC Sent to GIROPie', 'Bank verification typically completes in 24–48 hours.', 'amber');
  };

  const fastForwardSellerKyc = () => {
    const regNo = `GP-SELL-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    setState((prev) => ({
      ...prev,
      sellerKyc: {
        ...prev.sellerKyc,
        status: 'verified',
        registrationNo: regNo,
      },
      events: [
        makeEvent(
          'giropie',
          'GiroSafe',
          'SELLER_KYC_VERIFIED',
          `GIROPie returned Seller Registration No. ${regNo}; collection account active`,
          { regNo }
        ),
        ...prev.events,
      ],
    }));
    notify('Collection Account Active', `GIROPie Registration No. ${regNo} issued.`, 'emerald');
  };

  const createMandateInvite: EcosystemContextValue['createMandateInvite'] = ({
    accountId,
    type,
    limitInr,
    invoiceNo,
  }) => {
    const acc = state.accounts.find((a) => a.id === accountId)!;
    const token = `${acc.name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8)}-${Math.floor(
      1000 + Math.random() * 8999
    )}`;
    setState((prev) => ({
      ...prev,
      mandates: [
        {
          id: `MND-${Date.now()}`,
          accountId,
          buyerName: acc.name,
          buyerPhone: acc.phone,
          type,
          limitInr,
          invoiceNo,
          status: 'pending_buyer_otp',
          oneTimeLinkToken: token,
          createdAt: prev.simulationDate,
        },
        ...prev.mandates,
      ],
      accounts: prev.accounts.map((a) =>
        a.id === accountId
          ? { ...a, mandateRef: { type, limitInr, status: 'pending' } }
          : a
      ),
      notifications: [
        {
          id: `NTF-${Date.now()}`,
          timestamp: nowTimeLabel().slice(0, 5),
          channel: 'WhatsApp',
          recipient: `${acc.phone} (${acc.name})`,
          title: `One-Time GIROPie ${type === 'open' ? 'Open' : 'Invoice'} Mandate Link`,
          body: `Approve NACH mandate up to ₹${limitInr.toLocaleString('en-IN')} at /buyer-portal/${token}`,
        },
        ...prev.notifications,
      ],
      events: [
        makeEvent(
          'girosafe',
          'GIROPie Server → Buyer',
          'MANDATE_LINK_CREATED',
          `Generated one-time ${type} mandate link (${token}) for ${acc.name}`,
          { accountId, type, limitInr, token }
        ),
        ...prev.events,
      ],
    }));
    notify('Mandate Invite Sent', `One-time GIROPie link dispatched to ${acc.name}.`, 'emerald');
    return { token };
  };

  const approveMandateAsBuyer = (token: string, bankName: string): string | null => {
    const mnd = state.mandates.find((m) => m.oneTimeLinkToken === token);
    if (!mnd) return null;
    const prefix = bankName.slice(0, 4).toUpperCase().replace(/[^A-Z]/g, 'B');
    const umrn = `${prefix}7029${Math.floor(1000000 + Math.random() * 8999999)}`;

    setState((prev) => ({
      ...prev,
      mandates: prev.mandates.map((m) =>
        m.oneTimeLinkToken === token
          ? {
              ...m,
              status: 'active',
              umrn,
              buyerBank: `${bankName} (****${Math.floor(1000 + Math.random() * 8999)})`,
              approvedAt: prev.simulationDate,
            }
          : m
      ),
      accounts: prev.accounts.map((a) =>
        a.id === mnd.accountId
          ? {
              ...a,
              mandateRef: {
                umrn,
                type: mnd.type,
                limitInr: mnd.limitInr,
                status: 'active',
                bankName,
              },
            }
          : a
      ),
      invoices: prev.invoices.map((inv) =>
        inv.accountId === mnd.accountId && inv.status === 'mandate_not_active'
          ? {
              ...inv,
              status: 'scheduled',
              umrn,
              lastUpdatedNote: `UMRN ${umrn} issued via bank OTP — invoice moved to Scheduled`,
            }
          : inv
      ),
      events: [
        makeEvent(
          'giropie',
          'GiroSafe → OCEN Logic',
          'MANDATE_UMRN_ISSUED',
          `Bank/NACH issued UMRN ${umrn} for ${mnd.buyerName}; pending invoices moved to Scheduled`,
          { umrn, buyerName: mnd.buyerName, limitInr: mnd.limitInr }
        ),
        ...prev.events,
      ],
    }));

    notify('UMRN Issued by Bank', `${mnd.buyerName} linked (${umrn}). Invoices are now Scheduled!`, 'emerald');
    return umrn;
  };

  const buyerControlInvoice: EcosystemContextValue['buyerControlInvoice'] = (
    invoiceId,
    action,
    payload
  ) => {
    setState((prev) => {
      const inv = prev.invoices.find((i) => i.id === invoiceId);
      if (!inv) return prev;

      let nextInvoices = prev.invoices;
      let nextTickets = prev.tickets;
      let ntfTitle = '';
      let ntfBody = '';

      if (action === 'accept') {
        nextInvoices = prev.invoices.map((i) =>
          i.id === invoiceId
            ? { ...i, lastUpdatedNote: `Buyer accepted debit schedule for ${i.dueDate}` }
            : i
        );
        ntfTitle = `Buyer Accepted Debit — ${inv.invoiceNumber}`;
        ntfBody = `${inv.buyerName} confirmed debit on ${inv.dueDate}.`;
      } else if (action === 'delay') {
        const newDate = payload?.newDate || '2026-12-21';
        nextInvoices = prev.invoices.map((i) =>
          i.id === invoiceId
            ? {
                ...i,
                dueDate: newDate,
                status: 'scheduled',
                lastUpdatedNote: `Buyer delayed debit to ${newDate} (status remains Scheduled)`,
              }
            : i
        );
        ntfTitle = `Buyer Delayed Invoice — ${inv.invoiceNumber}`;
        ntfBody = `${inv.buyerName} shifted debit date to ${newDate}. Status remains Scheduled.`;
      } else if (action === 'split') {
        const half1 = Math.round(inv.amountInr / 2);
        const half2 = inv.amountInr - half1;
        nextInvoices = prev.invoices.map((i) =>
          i.id === invoiceId
            ? {
                ...i,
                status: 'scheduled',
                splitChildren: [
                  { id: 'P1', label: 'Tranche 1 (50%)', amountInr: half1, dueDate: i.dueDate },
                  {
                    id: 'P2',
                    label: 'Tranche 2 (50%)',
                    amountInr: half2,
                    dueDate: payload?.newDate || '2026-12-24',
                  },
                ],
                lastUpdatedNote: `Buyer split invoice into 2 scheduled tranches (status remains Scheduled)`,
              }
            : i
        );
        ntfTitle = `Buyer Split Invoice — ${inv.invoiceNumber}`;
        ntfBody = `${inv.buyerName} split ₹${inv.amountInr.toLocaleString('en-IN')} into two scheduled parts.`;
      } else if (action === 'dispute') {
        const reason = payload?.disputeReason || 'Quantity / rate mismatch raised by buyer';
        nextInvoices = prev.invoices.map((i) =>
          i.id === invoiceId
            ? {
                ...i,
                status: 'on_hold',
                disputeReason: reason,
                lastUpdatedNote: `Buyer disputed invoice: "${reason}" — Debit paused (On hold)`,
              }
            : i
        );
        nextTickets = [
          {
            id: `TKT-${Math.floor(500 + Math.random() * 499)}`,
            accountId: inv.accountId,
            accountName: inv.buyerName,
            subject: `Dispute on ${inv.invoiceNumber}: ${reason}`,
            linkedInvoiceNo: inv.invoiceNumber,
            priority: 'High',
            status: 'Open',
            createdAt: prev.simulationDate,
          },
          ...prev.tickets,
        ];
        ntfTitle = `Dispute Placed On Hold — ${inv.invoiceNumber}`;
        ntfBody = `${inv.buyerName} disputed ${inv.invoiceNumber}: "${reason}".`;
      }

      return {
        ...prev,
        invoices: nextInvoices,
        tickets: nextTickets,
        notifications: [
          {
            id: `NTF-${Date.now()}`,
            timestamp: nowTimeLabel().slice(0, 5),
            channel: 'WhatsApp',
            recipient: prev.company.verifiedPhone,
            title: ntfTitle,
            body: ntfBody,
          },
          ...prev.notifications,
        ],
        events: [
          makeEvent(
            'buyer',
            'GiroSafe → Seller & OCEN Logic',
            `BUYER_INVOICE_${action.toUpperCase()}`,
            ntfBody,
            { invoiceNumber: inv.invoiceNumber, action },
            action === 'dispute' ? 'error' : 'warning'
          ),
          ...prev.events,
        ],
      };
    });

    notify(
      action === 'dispute' ? 'Invoice Placed On Hold' : 'Buyer Schedule Updated',
      `Seller notified of ${action} action.`,
      action === 'dispute' ? 'crimson' : 'amber'
    );
  };

  const queueInvoiceForCollection = (invoiceId: string) => {
    setState((prev) => {
      const inv = prev.invoices.find((i) => i.id === invoiceId);
      if (!inv) return prev;
      return {
        ...prev,
        invoices: prev.invoices.map((i) =>
          i.id === invoiceId
            ? {
                ...i,
                status: 'queued',
                failureReason: undefined,
                lastUpdatedNote: "Seller clicked Collect — queued for today's GIROPie debit file",
              }
            : i
        ),
        events: [
          makeEvent(
            'girosafe',
            'GIROPie Queue',
            'INVOICE_QUEUED_FOR_DEBIT',
            `${inv.invoiceNumber} (₹${inv.amountInr.toLocaleString('en-IN')}) queued for daily NACH run`,
            { invoiceNumber: inv.invoiceNumber, umrn: inv.umrn }
          ),
          ...prev.events,
        ],
      };
    });
    notify('Queued for Debit File', "Invoice added to today's GIROPie consolidated batch.", 'amber');
  };

  const runDailyGiroPieBatch = (): number => {
    const queued = state.invoices.filter((i) => i.status === 'queued');
    if (queued.length === 0) return 0;

    const batchId = `GP-BATCH-${Math.floor(1300 + Math.random() * 899)}`;
    const submittedDate = state.simulationDate;
    const tPlusOne = computeTPlusOneDate(submittedDate);
    const totalAmount = queued.reduce((s, i) => s + i.amountInr, 0);

    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) =>
        i.status === 'queued'
          ? {
              ...i,
              status: 'pending_at_bank',
              submittedBatchId: batchId,
              submittedDate,
              expectedSettlementDate: tPlusOne,
              lastUpdatedNote: `Included in consolidated GIROPie file ${batchId}; T+1 expected ${tPlusOne}`,
            }
          : i
      ),
      debitBatches: [
        {
          id: batchId,
          batchDate: submittedDate,
          settlementDateT1: tPlusOne,
          totalSellers: 18,
          recordCount: queued.length,
          totalAmountInr: totalAmount,
          status: 'bank_processing',
          invoiceNumbers: queued.map((q) => q.invoiceNumber),
        },
        ...prev.debitBatches,
      ],
      events: [
        makeEvent(
          'giropie',
          'Bank / NACH Clearing',
          'DAILY_DEBIT_FILE_PRESENTED',
          `GIROPie built consolidated file ${batchId} (${queued.length} records, ₹${totalAmount.toLocaleString(
            'en-IN'
          )}); T+1 due ${tPlusOne}`,
          { batchId, tPlusOne, invoices: queued.map((q) => q.invoiceNumber) }
        ),
        ...prev.events,
      ],
    }));
    notify(
      `GIROPie Batch ${batchId} Sent`,
      `${queued.length} record(s) presented to Bank/NACH. T+1 result expected ${tPlusOne}.`,
      'amber'
    );
    return queued.length;
  };

  const simulateSettlementResult: EcosystemContextValue['simulateSettlementResult'] = (
    invoiceId,
    outcome,
    reason
  ) => {
    setState((prev) => {
      const inv = prev.invoices.find((i) => i.id === invoiceId);
      if (!inv) return prev;

      if (outcome === 'success') {
        const utr = `HDFCN26${Math.floor(317000000 + Math.random() * 600000000)}`;
        const receiptNo = `RCPT-${Math.floor(890 + Math.random() * 109)}`;
        return {
          ...prev,
          invoices: prev.invoices.map((i) =>
            i.id === invoiceId
              ? {
                  ...i,
                  status: 'success',
                  utr,
                  failureReason: undefined,
                  tallyReceiptPosted: true,
                  tallyReceiptVoucher: receiptNo,
                  lastUpdatedNote: `T+1 UTR ${utr} settled; Receipt ${receiptNo} auto-written to Tally`,
                }
              : i
          ),
          accounts: prev.accounts.map((a) =>
            a.id === inv.accountId
              ? {
                  ...a,
                  outstandingBalanceInr: Math.max(0, a.outstandingBalanceInr - inv.amountInr),
                }
              : a
          ),
          ledgerEntries: [
            {
              id: `LED-${Date.now()}`,
              date: prev.simulationDate,
              voucherNo: receiptNo,
              ledgerName: inv.buyerName,
              tallyGroup: 'Sundry Debtors',
              voucherType: 'Receipt (GiroSafe UTR)',
              debitInr: 0,
              creditInr: inv.amountInr,
              narration: `Auto-receipt via GiroSafe UTR ${utr} for ${inv.invoiceNumber}`,
              syncedFrom: 'GiroSafe Write-back',
            },
            ...prev.ledgerEntries,
          ],
          events: [
            makeEvent(
              'giropie',
              'GiroSafe → OCEN Logic → Tally',
              'DEBIT_UTR_SETTLED',
              `${inv.invoiceNumber} settled (UTR ${utr}); Receipt ${receiptNo} written to Tally & CRISP behavior log updated`,
              { invoiceNumber: inv.invoiceNumber, utr, receiptNo, amountInr: inv.amountInr }
            ),
            ...prev.events,
          ],
        };
      }

      if (outcome === 'failed') {
        const failReason = reason || 'Insufficient balance in buyer account (NPCI Code 51)';
        return {
          ...prev,
          invoices: prev.invoices.map((i) =>
            i.id === invoiceId
              ? {
                  ...i,
                  status: 'failed',
                  failureReason: failReason,
                  lastUpdatedNote: `Bank returned failure: ${failReason}. Click "Collect again" to retry.`,
                }
              : i
          ),
          events: [
            makeEvent(
              'giropie',
              'GiroSafe → CRISP Loop',
              'DEBIT_FAILED',
              `${inv.invoiceNumber} failed (${failReason}); available for Collect Again`,
              { invoiceNumber: inv.invoiceNumber, failReason },
              'error'
            ),
            ...prev.events,
          ],
        };
      }

      return {
        ...prev,
        invoices: prev.invoices.map((i) =>
          i.id === invoiceId
            ? {
                ...i,
                status: 'inquiry',
                lastUpdatedNote: 'No bank response after 48 hours — GIROPie inquiry raised',
              }
            : i
        ),
        events: [
          makeEvent(
            'giropie',
            'GiroSafe Operations',
            'BANK_INQUIRY_48H',
            `${inv.invoiceNumber} received no reply in 48h — GIROPie inquiry opened`,
            { invoiceNumber: inv.invoiceNumber },
            'warning'
          ),
          ...prev.events,
        ],
      };
    });

    notify(
      outcome === 'success'
        ? 'Settlement Succeeded & Tally Updated'
        : outcome === 'failed'
        ? 'Bank Debit Failed'
        : '48h Inquiry Escalated',
      outcome === 'success'
        ? 'UTR recorded and receipt auto-posted to OCEN Logic Ledger.'
        : outcome === 'failed'
        ? 'Bank reason logged; Collect Again unlocked.'
        : 'GIROPie is following up with the destination bank.',
      outcome === 'success' ? 'emerald' : outcome === 'failed' ? 'crimson' : 'amber'
    );
  };

  return (
    <EcosystemContext.Provider
      value={{
        state,
        activePersona,
        entryMode,
        isAuthenticated,
        inspectorOpen,
        tourOpen,
        tourStep,
        toast,
        setEntryMode,
        setInspectorOpen,
        setTourOpen,
        setTourStep,
        dismissToast,
        notify,
        switchPersona,
        signOut,
        signInDemo,
        completeSignUp,
        linkExistingCrispAccount,
        resetDemoState,
        processPaymentOrder,
        replayOrderWebhook,
        setProductLifecycle,
        toggleConsent,
        createAccount,
        updateCreditLimit,
        runTallySync,
        resolveTallyCandidate,
        bulkImportAccounts,
        addDeal,
        advanceDealStage,
        addTicket,
        resolveTicket,
        runCrispReport,
        retryCrispReport,
        pushCrispSummaryToOcen,
        submitSellerKyc,
        fastForwardSellerKyc,
        createMandateInvite,
        approveMandateAsBuyer,
        buyerControlInvoice,
        queueInvoiceForCollection,
        runDailyGiroPieBatch,
        simulateSettlementResult,
      }}
    >
      {children}
    </EcosystemContext.Provider>
  );
};

export function useEcosystem(): EcosystemContextValue {
  const ctx = useContext(EcosystemContext);
  if (!ctx) throw new Error('useEcosystem must be used inside EcosystemProvider');
  return ctx;
}
