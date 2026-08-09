import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { AppShell } from "./components/layout/AppShell";
import { Login } from "./pages/Login";
import { StudentDashboard } from "./pages/student/Dashboard";
import { AdminDashboard } from "./pages/admin/Dashboard";
import { DevComponents } from "./pages/DevComponents";

import { OpportunitiesBrowse } from "./pages/student/Opportunities";
import { OpportunityDetail } from "./pages/student/OpportunityDetail";
import { TrackedKanban } from "./pages/student/Tracked";
import { StudentCalendar } from "./pages/student/Calendar";
import { Settings as StudentSettings } from "./pages/student/Settings";
import { TrackedProvider } from "./contexts/TrackedContext";

import { PostOpportunity } from "./pages/admin/PostOpportunity";
import { ManageListings } from "./pages/admin/ManageListings";

import { AuditLog } from "./pages/admin/AuditLog";
import { ImportCSV } from "./pages/admin/ImportCSV";
import { ModerationQueue } from "./pages/admin/ModerationQueue";
import { Settings as AdminSettings } from "./pages/admin/Settings";
import { ErrorBoundary } from "./components/layout/ErrorBoundary";

function RootRedirect() {
  const { user, role } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${role}`} replace />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<Login />} />
            
            <Route path="/student" element={
              <TrackedProvider>
                <AppShell allowedRole="student" />
              </TrackedProvider>
            }>
              <Route index element={<StudentDashboard />} />
              <Route path="opportunities" element={<OpportunitiesBrowse />} />
              <Route path="opportunities/:id" element={<OpportunityDetail />} />
              <Route path="tracked" element={<TrackedKanban />} />
              <Route path="calendar" element={<StudentCalendar />} />
              <Route path="settings" element={<StudentSettings />} />
            </Route>

            <Route path="/admin" element={<AppShell allowedRole="admin" />}>
              <Route index element={<AdminDashboard />} />
              <Route path="post" element={<PostOpportunity />} />
              <Route path="opportunities/:id/edit" element={<PostOpportunity />} />
              <Route path="manage" element={<ManageListings />} />
              <Route path="moderation" element={<ModerationQueue />} />
              <Route path="import" element={<ImportCSV />} />
              <Route path="audit" element={<AuditLog />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route path="/dev/components" element={<DevComponents />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
