import { Outlet, Navigate } from "react-router-dom";
import React from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { useAuth } from "../../contexts/AuthContext";
import { CommandPalette } from "../ui/CommandPalette";

export function AppShell({ allowedRole }: { allowedRole?: 'admin' | 'student' }) {
  const { user, role } = useAuth();
  const [cmdOpen, setCmdOpen] = React.useState(false);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to={`/${role}`} replace />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg text-text-primary">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onSearchClick={() => setCmdOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
      <CommandPalette open={cmdOpen} setOpen={setCmdOpen} />
    </div>
  );
}
