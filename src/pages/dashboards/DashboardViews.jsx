// Re-export all refactored views
export { default as AdminDashboardView } from './views/AdminDashboard';
export { default as AdminPropertiesView } from './views/AdminProperties';
export { default as AdminPropertyDetailView } from './views/AdminPropertyDetail';
export { default as AdminFinancialsView } from './views/AdminFinancials';
export { default as AdminUsersView } from './views/AdminUsers';
export { default as AdminApprovalsView } from './views/AdminApprovals';
export { default as AdminServiceRequestsView } from './views/AdminServiceRequests';
export { default as AdminAgentMonitorView } from './views/AdminAgentMonitor';
export { default as AdminEventsView } from './views/AdminEvents';
export { default as AdminFeaturedView } from './views/AdminFeatured';
export { default as AdminSettingsView, AdminLogsView } from './views/AdminSettings'; // Moving Settings/Logs to one file for simplicity if needed or inline below

// Agent
export { default as AgentDashboardView } from './views/AgentDashboard';
// Agent Sub-views
export { default as AgentReferralsView } from './views/AgentReferrals';
export { default as AgentToolsView } from './views/AgentTools';
export { default as AgentAnalyticsView } from './views/AgentAnalytics';
export { default as AgentPropertiesView } from './views/AgentProperties';
export { default as AgentSellersView } from './views/AgentSellers';

// Accountant
export { default as AccountantDashboardView } from './views/AccountantDashboard';
// Accountant Sub-views
export { default as AccountantPayoutsView } from './views/AccountantPayouts';
export { default as AccountantVerificationsView } from './views/AccountantVerifications';
export { default as UploadFeesView } from './views/UploadFees';
export { default as RentSaleTrackingView } from './views/RentSaleTracking';

// Trainer
export { default as TrainerDashboardView } from './views/TrainerDashboard';
// Trainer Sub-views
export { default as TrainerEventsView } from './views/TrainerEvents';
export { default as TrainerTraineesView } from './views/TrainerTrainees';
export { default as TrainerMaterialsView } from './views/TrainerMaterials';
export { default as TrainerCertsView } from './views/TrainerCerts';
export { default as TrainerPerformanceView } from './views/TrainerPerformance';

// Seller
export { default as SellerDashboardView } from './views/SellerDashboard';
// Seller Sub-views placeholders
export const SellerListingsView = () => <div>My Listings View (Coming Soon)</div>;
export const SellerCreateView = () => <div>Create Listing View (Coming Soon)</div>;
export const SellerFavoritesView = () => <div>Favorites View (Coming Soon)</div>;
export const SellerReviewsView = () => <div>Reviews View (Coming Soon)</div>;
export const SellerPerformanceView = () => <div>Performance View (Coming Soon)</div>;

// Shared / Other
export { default as AdminCommissionsView } from './views/AdminCommissions';
export { default as AdminExpensesView } from './views/AdminExpenses';
export const PricingView = () => <div>Pricing View</div>;
