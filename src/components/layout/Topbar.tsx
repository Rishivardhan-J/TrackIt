import { useAuth } from "../../contexts/AuthContext";
import { useLocation } from "react-router-dom";

export function Topbar({ onSearchClick }: { onSearchClick?: () => void }) {
  const { user } = useAuth();
  const location = useLocation();

  // Simple breadcrumb generation based on path
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const title = pathSegments.length > 0 
    ? pathSegments[pathSegments.length - 1].charAt(0).toUpperCase() + pathSegments[pathSegments.length - 1].slice(1)
    : "Dashboard";

  return (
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
        <div className="h-8 w-8 rounded-full bg-surface-3 flex items-center justify-center text-[12px] font-medium text-text-primary uppercase border border-border">
          {user?.email.substring(0,2)}
        </div>
      </div>
    </header>
  );
}
