import React from 'react';
import BaseDashboardLayout from './BaseDashboardLayout';
import AdminSidebar from './AdminSidebar';
import AccountantSidebar from './AccountantSidebar';
import AgentSidebar from './AgentSidebar';
import TrainerSidebar from './TrainerSidebar';
import SellerSidebar from './SellerSidebar';

export const AdminLayout = () => <BaseDashboardLayout sidebar={AdminSidebar} />;
export const AccountantLayout = () => <BaseDashboardLayout sidebar={AccountantSidebar} />;
export const AgentLayout = () => <BaseDashboardLayout sidebar={AgentSidebar} />;
export const TrainerLayout = () => <BaseDashboardLayout sidebar={TrainerSidebar} />;
export const SellerLayout = () => <BaseDashboardLayout sidebar={SellerSidebar} />;
