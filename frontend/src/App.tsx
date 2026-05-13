import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UploadLesson from "./pages/UploadLesson";
import Units from "./pages/Units";
import ProtectedRoute from "./components/ProtectedRoute";
import Profile from "./pages/Profile";
import ChangePassword from "./pages/Change-Password";
import RecentLessons from "./pages/RecentLessons";
import DeadlineManager from "./pages/DeadlineManager";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminRoute from "./pages/admin/AdminRoute";
import Notifications from "./pages/Notifications";
import UnitSwapLogs from "./pages/admin/UnitSwapLogs";
import AuditLogDetail from "./pages/AuditLogDetail";
import AuditLogPage from "./pages/AuditLogPage";
import BackToTop from "./components/BackToTop";

const App: React.FC = () => {
  const location = useLocation();
  const hideLayout = location.pathname === "/login";

  return (
    <>
      {/* 🔔 TOAST TOÀN APP – PHẢI ĐẶT Ở ĐÂY */}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 5000,
          style: {
            fontSize: "14px",
          },
        }}
      />

      <div>
        {!hideLayout && <Sidebar />}
        {!hideLayout && <Topbar />}

        <div
          className={
            !hideLayout ? "ml-14 mt-14 min-h-screen w-auto overflow-x-auto" : ""
          }
        >
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/change-password" element={<ChangePassword />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<Profile />} />

              <Route path="/profile/audit-logs/:id" element={<AuditLogDetail />} />

              <Route path="/upload" element={<UploadLesson />} />
              <Route path="/units" element={<Units />} />
              <Route path="/recent" element={<RecentLessons />} />
              <Route path="/deadlines" element={<DeadlineManager />} />
              <Route path="notifications" element={<Notifications />} />
              {/* ✅ ROUTE NHẬT KÝ RESET MẬT KHẨU */}
              <Route element={<AdminRoute />}>
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/profile/audit-logs" element={<AuditLogPage />} />
                {/* ✅ ROUTE NHẬT KÝ ĐỔI ĐƠN VỊ */}
                <Route path="/units/swap-logs" element={<UnitSwapLogs />} />
              </Route>
            </Route>
          </Routes>
          <BackToTop/>
        </div>
      </div>
    </>
  );
};

export default App;
