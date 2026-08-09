import { useAuth } from "../../contexts/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { Dropdown, DropdownItem, DropdownDivider } from "../ui/Dropdown";
import { useLogout } from "../../hooks/useLogout";
import { Badge } from "../ui/Badge";
import { IconSettings, IconLogout } from "@tabler/icons-react";

export function Topbar({ onSearchClick }: { onSearchClick?: () => void }) {
  const { user } = useAuth();
  const location = useLocation();

  // Simple breadcrumb generation based on path
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const title = pathSegments.length > 0 
    ? pathSegments[pathSegments.length - 1].charAt(0).toUpperCase() + pathSegments[pathSegments.length - 1].slice(1)
    : "Dashboard";

  const { triggerLogout, LogoutModal } = useLogout();
  const navigate = useNavigate();

  const handleSettings = () => {
    if (user?.role === 'admin') navigate('/admin/settings');
    else navigate('/student/settings');
  };

  const adminRoleLabel = user?.adminRole === 'super_admin' ? 'Super Admin' : 'Moderator';

  return (
    <>
      {LogoutModal}
      <header className="h-14 border-b border-border bg-bg flex items-center justify-between px-6 sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <h1 className="text-[14px] font-semibold text-text-primary">{title}</h1>
      </div>
      <div className="flex items-center gap-4">
        <div 
          onClick={onSearchClick}
          className="hidden md:flex items-center gap-2 text-[12px] text-text-muted px-2 py-1 rounded border border-border bg-surface-2 cursor-pointer hover:border-text-primary transition-colors"
        >
          <span>Search...</span>
          <kbd className="font-sans px-1.5 py-0.5 rounded bg-surface-3 text-[10px] border border-border/50">⌘K</kbd>
        </div>
        <Dropdown
          trigger={
            <button className="h-8 w-8 rounded-full bg-surface-3 flex items-center justify-center text-[12px] font-medium text-text-primary uppercase border border-border hover:brightness-110 hover:border-text-secondary transition-all cursor-pointer">
              {user?.email.substring(0,2)}
            </button>
          }
        >
          <div className="p-4 flex flex-col gap-1 cursor-default">
            <span className="text-[13px] font-semibold text-text-primary">{user?.name}</span>
            <span className="text-[12px] text-text-secondary">{user?.email}</span>
            {user?.role === 'admin' && (
              <div className="mt-1">
                <Badge variant="neutral" className="px-1.5 py-0">{adminRoleLabel}</Badge>
              </div>
            )}
          </div>
          <DropdownDivider />
          <DropdownItem icon={IconSettings} onClick={handleSettings}>
            Settings
          </DropdownItem>
          <DropdownDivider />
          <DropdownItem icon={IconLogout} danger onClick={triggerLogout}>
            Log Out
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
    </>
  );
}
