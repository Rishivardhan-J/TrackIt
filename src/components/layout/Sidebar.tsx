import { NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { cn } from "../../lib/utils";
import { IconLayoutDashboard, IconBriefcase, IconBookmark, IconCalendar, IconSettings, IconPlus, IconListDetails, IconShieldCheck } from "@tabler/icons-react";
import { useLogout } from "../../hooks/useLogout";

export function Sidebar() {
  const { role } = useAuth();
  const { triggerLogout, LogoutModal } = useLogout();

  const studentLinks = [
    { to: "/student", label: "Dashboard", icon: IconLayoutDashboard, end: true },
    { to: "/student/opportunities", label: "Opportunities", icon: IconBriefcase },
    { to: "/student/tracked", label: "Tracked", icon: IconBookmark },
    { to: "/student/calendar", label: "Calendar", icon: IconCalendar },
    { to: "/student/settings", label: "Settings", icon: IconSettings },
  ];

  const adminLinks = [
    { to: "/admin", label: "Dashboard", icon: IconLayoutDashboard, end: true },
    { to: "/admin/post", label: "Post New", icon: IconPlus },
    { to: "/admin/manage", label: "Manage Listings", icon: IconListDetails },
    { to: "/admin/moderation", label: "Moderation Queue", icon: IconShieldCheck },
    { to: "/admin/settings", label: "Settings", icon: IconSettings },
  ];

  const links = role === 'admin' ? adminLinks : studentLinks;

  return (
    <aside className="w-64 border-r border-border bg-surface-1 flex-col hidden md:flex">
      <div className="h-14 flex items-center px-6 border-b border-border">
        <span className="font-bold text-[16px] tracking-tight">TrackIt.</span>
      </div>
      <div className="flex-1 py-6 px-3 flex flex-col gap-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2 rounded-btn text-[13px] font-medium transition-colors",
                isActive 
                  ? "bg-accent-dim text-accent" 
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-2"
              )
            }
          >
            <link.icon className="w-4 h-4" />
            {link.label}
          </NavLink>
        ))}
      </div>
      <div className="p-4 border-t border-border">
        <button 
          onClick={triggerLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-btn text-[13px] font-medium text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors cursor-pointer"
        >
          Logout
        </button>
      </div>
      {LogoutModal}
    </aside>
  );
}
