import React, { useEffect } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { ROUTES } from "@/constants/routes";

// Public Page Imports
import { HomePage } from "@/pages/public/HomePage";
import { AboutPage } from "@/pages/public/AboutPage";
import { AcademicsPage } from "@/pages/public/AcademicsPage";
import { FacilitiesPage } from "@/pages/public/FacilitiesPage";
import { GalleryPage } from "@/pages/public/GalleryPage";
import { FacultyPage } from "@/pages/public/FacultyPage";
import { NewsPage } from "@/pages/public/NewsPage";
import { AdmissionsPage } from "@/pages/public/AdmissionsPage";
import { ContactPage } from "@/pages/public/ContactPage";

// Portal routing & guards
import { ProtectedRoute, GuestRoute } from "@/components/auth/ProtectedRoute";
import { AdminLoginPage } from "@/pages/admin/AdminLoginPage";
import { UserLoginPage } from "@/pages/user/UserLoginPage";

// Layout Imports
import { AdminLayout } from "@/components/layout/AdminLayout";
import { UserLayout } from "@/components/layout/UserLayout";

// Admin Portal Pages Imports
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { GalleryManagementPage } from "@/pages/admin/GalleryManagementPage";
import { FacultyManagementPage } from "@/pages/admin/FacultyManagementPage";
import { NewsManagementPage } from "@/pages/admin/NewsManagementPage";
import { AdmissionsManagementPage } from "@/pages/admin/AdmissionsManagementPage";
import { ContactManagementPage } from "@/pages/admin/ContactManagementPage";
import { SettingsManagementPage } from "@/pages/admin/SettingsManagementPage";

// Parent / Student Portal Pages Imports
import { ProfilePage } from "@/pages/user/ProfilePage";
import { AdmissionStatusPage } from "@/pages/user/AdmissionStatusPage";
import { NotificationsPage } from "@/pages/user/NotificationsPage";
import { SchoolInfoPage } from "@/pages/user/SchoolInfoPage";
import { ContactSchoolPage } from "@/pages/user/ContactSchoolPage";

// Scroll to top on route change helper
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    const html = document.documentElement;
    const originalStyle = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = originalStyle;
  }, [pathname]);

  return null;
}

export const AppRoutes: React.FC = () => {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public Routes */}
        <Route path={ROUTES.HOME} element={<HomePage />} />
        <Route path={ROUTES.ABOUT} element={<AboutPage />} />
        <Route path={ROUTES.ACADEMICS} element={<AcademicsPage />} />
        <Route path={ROUTES.FACILITIES} element={<FacilitiesPage />} />
        <Route path={ROUTES.GALLERY} element={<GalleryPage />} />
        <Route path={ROUTES.FACULTY} element={<FacultyPage />} />
        <Route path={ROUTES.NEWS} element={<NewsPage />} />
        <Route path={ROUTES.ADMISSIONS} element={<AdmissionsPage />} />
        <Route path={ROUTES.CONTACT} element={<ContactPage />} />

        {/* Portal Entry Authentication */}
        <Route element={<GuestRoute />}>
          <Route path={ROUTES.LOGIN} element={<UserLoginPage />} />
          <Route path={ROUTES.ADMIN.LOGIN} element={<AdminLoginPage />} />
        </Route>

        {/* Admin Portal Protected Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRole="admin" />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to={ROUTES.ADMIN.DASHBOARD} replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="gallery" element={<GalleryManagementPage />} />
            <Route path="faculty" element={<FacultyManagementPage />} />
            <Route path="news" element={<NewsManagementPage />} />
            <Route path="admissions" element={<AdmissionsManagementPage />} />
            <Route path="contact" element={<ContactManagementPage />} />
            <Route path="settings" element={<SettingsManagementPage />} />
          </Route>
        </Route>

        {/* Parent / Student Portal Protected Routes */}
        <Route path="/user" element={<ProtectedRoute allowedRole="user" />}>
          <Route element={<UserLayout />}>
            <Route index element={<Navigate to="/user/dashboard" replace />} />
            <Route path="dashboard" element={<AdmissionStatusPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="school-info" element={<SchoolInfoPage />} />
            <Route path="contact-school" element={<ContactSchoolPage />} />
          </Route>
        </Route>

        {/* Redirects for user routes to secure /user namespace (protected by User guard) */}
        <Route element={<ProtectedRoute allowedRole="user" />}>
          <Route path="/dashboard" element={<Navigate to="/user/dashboard" replace />} />
          <Route path="/profile" element={<Navigate to="/user/profile" replace />} />
          <Route path="/notifications" element={<Navigate to="/user/notifications" replace />} />
          <Route path="/school-info" element={<Navigate to="/user/school-info" replace />} />
          <Route path="/contact-school" element={<Navigate to="/user/contact-school" replace />} />
        </Route>

        {/* Fallback to Home */}
        <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
      </Routes>
      <Toaster position="top-right" richColors closeButton />
    </>
  );
};
