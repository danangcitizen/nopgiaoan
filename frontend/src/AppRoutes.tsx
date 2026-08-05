import { Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import { useTheme } from "./context/ThemeContext";

import AppLayout from "./AppLayout";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./pages/admin/AdminRoute";
import BackToTop from "./components/BackToTop";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UploadLesson from "./pages/UploadLesson";
import Units from "./pages/units/Units";
import Profile from "./pages/Profile";
import RecentLessons from "./pages/RecentLessons";
import DeadlineManager from "./pages/DeadlineManager";
import Notifications from "./pages/Notifications";
import AuditLogDetail from "./pages/AuditLogDetail";
import AuditLogPage from "./pages/AuditLogPage";
import UnitSwapLogs from "./pages/admin/UnitSwapLogs";
import AdminUsers from "./pages/admin/AdminUsers";
import Account from "./pages/admin/Account";
import Position from "./pages/admin/Position";
import { ChangePasswordForm } from "./pages/admin/ChangePasswordForm";
import Help from "@/pages/Helps";
import UnitOrgTree from "@/pages/units/UnitOrgTree";

export default function AppRoutes() {
  const { theme } = useTheme();

  return (
    <>
      <ToastContainer position="top-center" autoClose={2000} closeButton theme={theme} />

      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/change-password" element={<ChangePasswordForm />} />
        <Route path="/help" element={<Help />} />
        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />

            <Route path="upload" element={<UploadLesson />} />

            <Route path="units" element={<UnitOrgTree />} /> 
            {/* <Route path="units" element={<Units />} />  */}
            <Route path="recent" element={<RecentLessons />} />

            <Route path="deadlines" element={<DeadlineManager />} />

            <Route path="notifications" element={<Notifications />} />

            <Route path="profile" element={<Profile />} />

            <Route path="profile/audit-logs/:id" element={<AuditLogDetail />} />

            <Route element={<AdminRoute />}>
              <Route path="admin/users" element={<AdminUsers />} />

              <Route path="admin/accounts" element={<Account />} />

              <Route path="admin/positions" element={<Position />} />

              <Route path="profile/audit-logs" element={<AuditLogPage />} />

              <Route path="units/swap-logs" element={<UnitSwapLogs />} />
            </Route>
          </Route>
        </Route>
      </Routes>

      <BackToTop />
    </>
  );
}
