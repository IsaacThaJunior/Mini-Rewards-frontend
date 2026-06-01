import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import AppLayout from "@/components/AppLayout";
import AdminLayout from "@/components/AdminLayout";

import AuthPage from "@/pages/AuthPage";
import Dashboard from "@/pages/Dashboard";
import PointsHistory from "@/pages/PointsHistory";
import WalletPage from "@/pages/WalletPage";
import RedemptionsPage from "@/pages/RedemptionsPage";
import ApiKeysPage from "@/pages/ApiKeysPage";
import AdminUsers from "@/pages/AdminUsers";
import AdminRedemptions from "@/pages/AdminRedemptions";
import SystemStats from "@/pages/SystemStats";
import AuditLogs from "@/pages/AuditLogs";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<AuthPage />} />

        {/* ── User section ──────────────────────────────────── */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard"   element={<Dashboard />} />
          <Route path="/points"      element={<PointsHistory />} />
          <Route path="/wallet"      element={<WalletPage />} />
          <Route path="/redemptions" element={<RedemptionsPage />} />
          <Route path="/keys"        element={<ApiKeysPage />} />
        </Route>

        {/* ── Admin section — completely separate shell ─────── */}
        <Route
          element={
            <ProtectedRoute requireAdmin>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin/users"       element={<AdminUsers />} />
          <Route path="/admin/redemptions" element={<AdminRedemptions />} />
          <Route
            path="/admin/stats"
            element={
              <ProtectedRoute requireSuperadmin>
                <SystemStats />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/audit"
            element={
              <ProtectedRoute requireSuperadmin>
                <AuditLogs />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
}
