import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { EcosystemProvider } from './context/EcosystemContext';
import { EcosystemShell } from './components/layout/EcosystemShell';

import { AuthLoginPage, AuthSignUpPage } from './pages/auth/AuthPages';
import { UliLauncherPage } from './pages/uli/UliLauncherPage';
import { UliBillingPage } from './pages/uli/UliBillingPage';
import { UliProfilePage } from './pages/uli/UliProfilePage';
import { UliConsentsPage } from './pages/uli/UliConsentsPage';
import { UliSupportOpsPage } from './pages/uli/UliSupportOpsPage';

import { OcenDashboardPage } from './pages/ocen/OcenDashboardPage';
import { OcenAccountsPage } from './pages/ocen/OcenAccountsPage';
import { OcenAccountDetailPage } from './pages/ocen/OcenAccountDetailPage';
import {
  OcenContactsPage,
  OcenDealsPage,
  OcenTicketsPage,
} from './pages/ocen/OcenCrmPages';
import { OcenLedgerSyncPage } from './pages/ocen/OcenLedgerSyncPage';

import { CrispDashboardPage } from './pages/crisp/CrispDashboardPage';
import { CrispWizardPage } from './pages/crisp/CrispWizardPage';
import { CrispReportPage } from './pages/crisp/CrispReportPage';
import { CrispMoneyWorkflowPage } from './pages/crisp/CrispMoneyWorkflowPage';

import { GiroSafeDashboardPage } from './pages/girosafe/GiroSafeDashboardPage';
import { GiroSafeKycPage } from './pages/girosafe/GiroSafeKycPage';
import { GiroSafeMandatesPage } from './pages/girosafe/GiroSafeMandatesPage';
import { GiroSafeCollectionsPage } from './pages/girosafe/GiroSafeCollectionsPage';
import { GiroSafeBillingPage } from './pages/girosafe/GiroSafeBillingPage';

import { BuyerPortalPage } from './pages/buyer/BuyerPortalPage';

export function App() {
  return (
    <BrowserRouter>
      <EcosystemProvider>
        <EcosystemShell>
          <Routes>
            <Route path="/" element={<AuthLoginPage />} />
            <Route path="/landing" element={<AuthLoginPage />} />
            <Route path="/auth/login" element={<AuthLoginPage />} />
            <Route path="/auth/signup" element={<AuthSignUpPage />} />

            {/* ULI Core Control Plane */}
            <Route path="/uli/launcher" element={<UliLauncherPage />} />
            <Route path="/uli/billing" element={<UliBillingPage />} />
            <Route path="/uli/profile" element={<UliProfilePage />} />
            <Route path="/uli/consents" element={<UliConsentsPage />} />
            <Route path="/uli/support" element={<UliSupportOpsPage />} />

            {/* OCEN Logic ERP */}
            <Route path="/ocen/dashboard" element={<OcenDashboardPage />} />
            <Route path="/ocen/accounts" element={<OcenAccountsPage />} />
            <Route path="/ocen/accounts/:id" element={<OcenAccountDetailPage />} />
            <Route path="/ocen/contacts" element={<OcenContactsPage />} />
            <Route path="/ocen/deals" element={<OcenDealsPage />} />
            <Route path="/ocen/tickets" element={<OcenTicketsPage />} />
            <Route path="/ocen/ledger" element={<OcenLedgerSyncPage />} />

            {/* CRISP Underwriting */}
            <Route path="/crisp/dashboard" element={<CrispDashboardPage />} />
            <Route path="/crisp/check/:service" element={<CrispWizardPage />} />
            <Route path="/crisp/reports/:id" element={<CrispReportPage />} />
            <Route path="/crisp/money/:workflow" element={<CrispMoneyWorkflowPage />} />

            {/* GiroSafe Invoice Collection */}
            <Route path="/girosafe/dashboard" element={<GiroSafeDashboardPage />} />
            <Route path="/girosafe/kyc" element={<GiroSafeKycPage />} />
            <Route path="/girosafe/mandates" element={<GiroSafeMandatesPage />} />
            <Route path="/girosafe/collections" element={<GiroSafeCollectionsPage />} />
            <Route path="/girosafe/billing" element={<GiroSafeBillingPage />} />

            {/* Buyer / Retailer Bank Simulator */}
            <Route path="/buyer-portal/:token" element={<BuyerPortalPage />} />
            <Route path="/buyer-portal" element={<BuyerPortalPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </EcosystemShell>
      </EcosystemProvider>
    </BrowserRouter>
  );
}

export default App;
