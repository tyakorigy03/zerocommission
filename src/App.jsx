import React from 'react'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import Home from './pages/home'
import Signup from './pages/Signup'
import Login from './pages/Login'
import VerifyEmail from './pages/VerifyEmail'
import Products from './pages/Products'
import Dashboard from './pages/Dashboard'
import MyListings from './pages/MyListings'
import Favorites from './pages/Favorites'
import Reviews from './pages/Reviews'
import ChangePassword from './pages/ChangePassword'

import CreateListing from './pages/CreateListing'
import ProductDetails from './pages/ProductDetails'

// Support Pages
import HelpCenter from './pages/support/HelpCenter'
import TermsOfService from './pages/support/TermsOfService'
import PrivacyPolicy from './pages/support/PrivacyPolicy'
import SafetyTips from './pages/support/SafetyTips'
import ReportIssue from './pages/support/ReportIssue'

import { UserProvider } from './context/UserContext'
import { LanguageProvider } from './context/LanguageContext'

import ScrollToTop from './components/ScrollToTop'

import ProtectedRoute from './components/ProtectedRoute'
import RoleProtectedRoute from './components/RoleProtectedRoute'

// Layouts
import { AdminLayout, AccountantLayout, AgentLayout, TrainerLayout, SellerLayout } from './components/layouts'

// Views
import {
  AdminDashboardView, AdminApprovalsView, AdminServiceRequestsView, AdminAgentMonitorView, AdminUsersView, AdminSettingsView, AdminLogsView, AdminEventsView, AdminPropertiesView, AdminPropertyDetailView, AdminFinancialsView, AdminFeaturedView,
  AccountantDashboardView, AccountantPayoutsView, AccountantVerificationsView, UploadFeesView, RentSaleTrackingView,
  AgentDashboardView, AgentReferralsView, AgentToolsView, AgentAnalyticsView, AgentPropertiesView, AgentSellersView,
  TrainerDashboardView, TrainerEventsView, TrainerTraineesView, TrainerMaterialsView, TrainerCertsView, TrainerPerformanceView,
  SellerDashboardView, SellerListingsView, SellerCreateView, SellerFavoritesView, SellerReviewsView, SellerPerformanceView,
  AdminCommissionsView, AdminExpensesView, PricingView
} from './pages/dashboards/DashboardViews'

export default function App() {
  return (
    <>
      <LanguageProvider>
        <UserProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/login" element={<Login />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/products" element={<Products />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
              {/* Role-Specific Dashboard Routes */}
              <Route path="/dashboard/admin" element={<RoleProtectedRoute allowedRoles={['admin']}><AdminLayout /></RoleProtectedRoute>}>
                <Route index element={<AdminDashboardView />} />
                <Route path="properties" element={<AdminPropertiesView />} />
                <Route path="properties/:id" element={<AdminPropertyDetailView />} />
                <Route path="service-requests" element={<AdminServiceRequestsView />} />
                <Route path="agent-monitor" element={<AdminAgentMonitorView />} />
                <Route path="approvals" element={<AdminApprovalsView />} />
                <Route path="users" element={<AdminUsersView />} />
                <Route path="financials" element={<AdminFinancialsView />} />
                <Route path="settings" element={<AdminSettingsView />} />
                <Route path="logs" element={<AdminLogsView />} />
                <Route path="events" element={<AdminEventsView />} />
                <Route path="featured" element={<AdminFeaturedView />} />
                <Route path="commissions" element={<AdminCommissionsView />} />
                <Route path="expenses" element={<AdminExpensesView />} />
              </Route>

              <Route path="/dashboard/accountant" element={<RoleProtectedRoute allowedRoles={['accountant']}><AccountantLayout /></RoleProtectedRoute>}>
                <Route index element={<AccountantDashboardView />} />
                <Route path="upload-fees" element={<UploadFeesView />} />
                <Route path="transactions" element={<RentSaleTrackingView />} />
                <Route path="payouts" element={<AccountantPayoutsView />} />
                <Route path="verifications" element={<AccountantVerificationsView />} />
                <Route path="expenses" element={<AdminExpensesView />} />
                <Route path="pricing" element={<PricingView />} />
                <Route path="commissions" element={<AdminCommissionsView />} />
                <Route path="sellers" element={<AgentSellersView />} />
                <Route path="referrals" element={<AgentReferralsView />} />
                <Route path="properties" element={<AgentPropertiesView />} />
              </Route>

              <Route path="/dashboard/agent" element={<RoleProtectedRoute allowedRoles={['agent']}><AgentLayout /></RoleProtectedRoute>}>
                <Route index element={<AgentDashboardView />} />
                <Route path="referrals" element={<AgentReferralsView />} />
                <Route path="commissions" element={<AdminCommissionsView />} />
                <Route path="tools" element={<AgentToolsView />} />
                <Route path="analytics" element={<AgentAnalyticsView />} />
                <Route path="properties" element={<AgentPropertiesView />} />
                <Route path="sellers" element={<AgentSellersView />} />
              </Route>

              <Route path="/dashboard/trainer" element={<RoleProtectedRoute allowedRoles={['trainer']}><TrainerLayout /></RoleProtectedRoute>}>
                <Route index element={<TrainerDashboardView />} />
                <Route path="events" element={<TrainerEventsView />} />
                <Route path="students" element={<TrainerTraineesView />} />
                <Route path="materials" element={<TrainerMaterialsView />} />
                <Route path="certs" element={<TrainerCertsView />} />
                <Route path="performance" element={<TrainerPerformanceView />} />
                <Route path="commissions" element={<AdminCommissionsView />} />
                <Route path="expenses" element={<AdminExpensesView />} />
                <Route path="pricing" element={<PricingView />} />
                <Route path="sellers" element={<AgentSellersView />} />
                <Route path="referrals" element={<AgentReferralsView />} />
                <Route path="properties" element={<AgentPropertiesView />} />
              </Route>

              <Route path="/dashboard/seller" element={<RoleProtectedRoute allowedRoles={['seller']}><SellerLayout /></RoleProtectedRoute>}>
                <Route index element={<SellerDashboardView />} />
                <Route path="listings" element={<SellerListingsView />} />
                <Route path="create" element={<SellerCreateView />} />
                <Route path="favorites" element={<SellerFavoritesView />} />
                <Route path="reviews" element={<SellerReviewsView />} />
                <Route path="performance" element={<SellerPerformanceView />} />
              </Route>


              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/create-listing" element={<CreateListing />} />

              {/* Support Routes */}
              <Route path="/help-center" element={<HelpCenter />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/safety-tips" element={<SafetyTips />} />
              <Route path="/report-issue" element={<ReportIssue />} />

              {/* Fallback */}
              <Route path="/dashboard/*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </UserProvider>
      </LanguageProvider>
    </>
  )
}
