export type PortalId = 'uli' | 'ocen' | 'crisp' | 'girosafe' | 'buyer';
export type ProductId = 'ocen_logic' | 'crisp' | 'girosafe';
export type EntryMode = 'uli' | 'standalone';

export type SupplyChainRole = 'manufacturer' | 'reseller' | 'retailer' | 'r1x_ops';
export type SubscriptionLifecycle = 'active' | 'expiring_soon' | 'read_only_grace' | 'closed';

export type PersonaId =
  | 'distributor'
  | 'manufacturer'
  | 'legacy_crisp'
  | 'retailer'
  | 'r1x_ops';

export type CrispServiceType = 'bsa' | 'gst' | 'itr' | 'cibil' | 'kyc';
export type CrispReportStatus = 'processing' | 'ready' | 'timed_out' | 'consent_pending';

export type GiroSafeInvoiceStatus =
  | 'mandate_not_active'
  | 'scheduled'
  | 'queued'
  | 'pending_at_bank'
  | 'success'
  | 'on_hold'
  | 'inquiry'
  | 'failed';

export interface CompanyProfile {
  id: string;
  name: string;
  pan: string;
  gstin: string;
  role: SupplyChainRole;
  contactName: string;
  verifiedEmail: string;
  verifiedPhone: string;
  city: string;
  crispLinkedEmail?: string;
  crispAccountLinked: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Finance Manager' | 'Credit Analyst' | 'Ops Viewer';
  allowedProducts: ProductId[];
  status: 'Active' | 'Invited';
}

export interface ProductEntitlement {
  product: ProductId;
  name: string;
  domain: string;
  billingModel: 'subscription' | 'per_report' | 'monthly_usage';
  lifecycle: SubscriptionLifecycle;
  planName: string;
  monthlyFeeInr: number;
  validUntil: string;
  reportCredits?: number;
}

export interface ConsentRecord {
  id: string;
  sourceProduct: ProductId | 'uli';
  targetProduct: ProductId;
  title: string;
  description: string;
  granted: boolean;
  subjectOtpRequired: boolean;
  updatedAt: string;
}

export interface PaymentOrder {
  id: string;
  createdAt: string;
  productLabel: string;
  baseAmountInr: number;
  gstAmountInr: number;
  totalAmountInr: number;
  method: 'UPI' | 'Corporate Card' | 'NetBanking';
  status: 'paid' | 'open_failed' | 'pending_webhook';
  failureReason?: string;
  webhookIdempotencyKey: string;
  webhookCount: number;
  invoiceNo?: string;
}

export interface CustomerAccount {
  id: string;
  companyId: string;
  name: string;
  gstin?: string;
  pan?: string;
  phone: string;
  email: string;
  city: string;
  tallyLedgerName?: string;
  tallyGroup: 'Sundry Debtors' | 'Manual' | 'CSV Import';
  outstandingBalanceInr: number;
  approvedCreditLimitInr: number;
  overdueDays: number;
  crispSummary?: {
    reportRefId: string;
    service: CrispServiceType;
    riskBand: 'Low' | 'Moderate' | 'High';
    scoreLabel: string;
    monthlyTurnoverInr: number;
    lastCheckedAt: string;
    consentVerified: boolean;
  };
  mandateRef?: {
    umrn?: string;
    type: 'open' | 'invoice';
    limitInr: number;
    status: 'active' | 'pending' | 'none';
    bankName?: string;
  };
}

export interface TallyCandidate {
  id: string;
  ledgerName: string;
  tallyGroup: string;
  gstin?: string;
  phone?: string;
  balanceInr: number;
  classification: 'auto_create' | 'auto_link' | 'review_needed' | 'ledger_only';
  matchedAccountId?: string;
  matchedAccountName?: string;
  reason: string;
  resolved: boolean;
  resolutionAction?: 'linked' | 'created' | 'ignored';
}

export interface ContactRecord {
  id: string;
  accountId: string;
  accountName: string;
  name: string;
  designation: string;
  phone: string;
  email: string;
  isPrimaryMandateContact: boolean;
}

export interface DealRecord {
  id: string;
  accountId: string;
  accountName: string;
  title: string;
  valueInr: number;
  stage: 'Qualification' | 'Credit Review' | 'Approved' | 'Invoiced';
  owner: string;
  expectedClose: string;
}

export interface TicketRecord {
  id: string;
  accountId: string;
  accountName: string;
  subject: string;
  linkedInvoiceNo?: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  date: string;
  voucherNo: string;
  ledgerName: string;
  tallyGroup: string;
  voucherType: 'Sales' | 'Receipt (GiroSafe UTR)' | 'Opening Balance' | 'Bank';
  debitInr: number;
  creditInr: number;
  narration: string;
  syncedFrom: 'Tally XML' | 'GiroSafe Write-back';
}

export interface CrispReport {
  id: string;
  refCode: string;
  service: CrispServiceType;
  entityName: string;
  gstinOrId: string;
  accountId?: string;
  createdAt: string;
  status: CrispReportStatus;
  consentMethod: string;
  subjectOtpVerified: boolean;
  riskBand: 'Low' | 'Moderate' | 'High';
  headlineMetric: string;
  pushedToOcenLogic: boolean;
  summaryText: string;
  metrics: {
    avgMonthlyInflowInr: number;
    avgEodBalanceInr: number;
    bounceCount: number;
    emiObligationInr: number;
    gstComplianceScore: string;
    cibilScore?: number;
    overdueAccounts?: number;
    debtToEquity?: string;
  };
}

export interface GiroSafeSellerKYC {
  status: 'not_submitted' | 'pending_verification' | 'verified';
  pan: string;
  gstin: string;
  settlementBank: string;
  accountMask: string;
  ifsc: string;
  registrationNo?: string;
  submittedAt?: string;
}

export interface NachMandate {
  id: string;
  accountId: string;
  buyerName: string;
  buyerPhone: string;
  buyerBank?: string;
  type: 'open' | 'invoice';
  limitInr: number;
  invoiceNo?: string;
  status: 'pending_buyer_otp' | 'active' | 'revoked';
  umrn?: string;
  oneTimeLinkToken: string;
  createdAt: string;
  approvedAt?: string;
}

export interface CollectionInvoice {
  id: string;
  invoiceNumber: string;
  accountId: string;
  buyerName: string;
  buyerPhone: string;
  amountInr: number;
  dueDate: string;
  status: GiroSafeInvoiceStatus;
  umrn?: string;
  utr?: string;
  failureReason?: string;
  disputeReason?: string;
  splitChildren?: Array<{
    id: string;
    label: string;
    amountInr: number;
    dueDate: string;
  }>;
  submittedBatchId?: string;
  submittedDate?: string;
  expectedSettlementDate?: string;
  tallyReceiptPosted: boolean;
  tallyReceiptVoucher?: string;
  lastUpdatedNote: string;
}

export interface DebitBatchFile {
  id: string;
  batchDate: string;
  settlementDateT1: string;
  totalSellers: number;
  recordCount: number;
  totalAmountInr: number;
  status: 'submitted_to_giropie' | 'bank_processing' | 'settled';
  invoiceNumbers: string[];
}

export interface EventBusMessage {
  id: string;
  timestamp: string;
  source: PortalId | 'giropie' | 'tally_client' | 'payment_gateway';
  target: string;
  eventType: string;
  summary: string;
  payloadPreview: string;
  status: 'delivered' | 'warning' | 'error';
}

export interface NotificationDispatch {
  id: string;
  timestamp: string;
  channel: 'WhatsApp' | 'Email' | 'In-App';
  recipient: string;
  title: string;
  body: string;
}
