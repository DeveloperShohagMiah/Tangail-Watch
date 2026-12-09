import { Route, Routes } from 'react-router-dom';
import ScrollToTop from '@/components/common/ScrollToTop.jsx';
import PublicLayout from '@/layouts/PublicLayout.jsx';
import DashboardLayout from '@/layouts/DashboardLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import { CITIZEN_ROLES, STAFF_ROLES, ADMIN_ROLES } from '@/lib/permissions.js';

import HomePage from '@/pages/home/HomePage.jsx';
import ReportsPage from '@/pages/reports/ReportsPage.jsx';
import ReportDetailsPage from '@/pages/reports/ReportDetailsPage.jsx';
import ReportIssuePage from '@/pages/reportIssue/ReportIssuePage.jsx';
import MapPage from '@/pages/map/MapPage.jsx';
import AboutPage from '@/pages/about/AboutPage.jsx';
import LoginPage from '@/pages/auth/LoginPage.jsx';
import RegisterPage from '@/pages/auth/RegisterPage.jsx';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage.jsx';
import NotFoundPage from '@/pages/NotFoundPage.jsx';

import DashboardOverviewPage from '@/pages/dashboard/OverviewPage.jsx';
import MyReportsPage from '@/pages/dashboard/MyReportsPage.jsx';
import MyReportDetailPage from '@/pages/dashboard/MyReportDetailPage.jsx';
import NotificationsPage from '@/pages/dashboard/NotificationsPage.jsx';
import ProfilePage from '@/pages/dashboard/ProfilePage.jsx';
import SettingsPage from '@/pages/dashboard/SettingsPage.jsx';

import AdminOverviewPage from '@/pages/admin/AdminOverviewPage.jsx';
import AdminReportsPage from '@/pages/admin/AdminReportsPage.jsx';
import AdminReportDetailPage from '@/pages/admin/AdminReportDetailPage.jsx';
import AdminUsersPage from '@/pages/admin/AdminUsersPage.jsx';
import AdminCategoriesPage from '@/pages/admin/AdminCategoriesPage.jsx';
import AdminNotificationsPage from '@/pages/admin/AdminNotificationsPage.jsx';
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage.jsx';

export default function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="reports/:id" element={<ReportDetailsPage />} />
          <Route path="map" element={<MapPage />} />
          <Route
            path="report-issue"
            element={<ProtectedRoute><ReportIssuePage /></ProtectedRoute>}
          />
          <Route path="about" element={<AboutPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        </Route>

        <Route element={<ProtectedRoute roles={CITIZEN_ROLES}><DashboardLayout variant="citizen" /></ProtectedRoute>}>
          <Route path="dashboard" element={<DashboardOverviewPage />} />
          <Route path="dashboard/my-reports" element={<MyReportsPage />} />
          <Route path="dashboard/my-reports/:id" element={<MyReportDetailPage />} />
          <Route path="dashboard/notifications" element={<NotificationsPage />} />
          <Route path="dashboard/profile" element={<ProfilePage />} />
          <Route path="dashboard/settings" element={<SettingsPage />} />
        </Route>

        <Route element={<ProtectedRoute roles={STAFF_ROLES}><DashboardLayout variant="admin" /></ProtectedRoute>}>
          <Route path="admin" element={<AdminOverviewPage />} />
          <Route path="admin/reports" element={<AdminReportsPage />} />
          <Route path="admin/reports/:id" element={<AdminReportDetailPage />} />
          <Route path="admin/categories" element={<AdminCategoriesPage />} />
          <Route path="admin/notifications" element={<AdminNotificationsPage />} />
          <Route
            path="admin/users"
            element={<ProtectedRoute roles={ADMIN_ROLES}><AdminUsersPage /></ProtectedRoute>}
          />
          <Route
            path="admin/settings"
            element={<ProtectedRoute roles={ADMIN_ROLES}><AdminSettingsPage /></ProtectedRoute>}
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
