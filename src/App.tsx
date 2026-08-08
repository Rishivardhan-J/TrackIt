import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { AppShell } from "./components/layout/AppShell";
import { Login } from "./pages/Login";
import { StudentDashboard } from "./pages/student/Dashboard";
import { AdminDashboard } from "./pages/admin/Dashboard";
import { DevComponents } from "./pages/DevComponents";

import { OpportunitiesBrowse } from "./pages/student/Opportunities";

function RootRedirect() {
  const { user, role } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${role}`} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          
          <Route path="/student" element={<AppShell allowedRole="student" />}>
            <Route index element={<StudentDashboard />} />
            <Route path="opportunities" element={<OpportunitiesBrowse />} />
            <Route path="opportunities/:id" element={<StudentDashboard />} />
            <Route path="tracked" element={<StudentDashboard />} />
            <Route path="calendar" element={<StudentDashboard />} />
            <Route path="settings" element={<StudentDashboard />} />
          </Route>

          <Route path="/admin" element={<AppShell allowedRole="admin" />}>
            <Route index element={<AdminDashboard />} />
            <Route path="post" element={<AdminDashboard />} />
            <Route path="manage" element={<AdminDashboard />} />
            <Route path="moderation" element={<AdminDashboard />} />
            <Route path="settings" element={<AdminDashboard />} />
          </Route>

          <Route path="/dev/components" element={<DevComponents />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
