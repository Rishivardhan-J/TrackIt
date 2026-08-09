import * as React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { updateUserProfile, updateNotificationPrefs, getNotificationPrefs } from "../../lib/dataService";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Toggle } from "../../components/ui/Toggle";
import { Badge } from "../../components/ui/Badge";
import { IconDeviceFloppy } from "@tabler/icons-react";
import type { AdminNotificationPrefs } from "../../types";
import { SectionedFormPage } from "../../components/layout/SectionedFormPage";
import { useLogout } from "../../hooks/useLogout";

const SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'account', label: 'Account' }
];

export function Settings() {
  const { user } = useAuth();
  const { triggerLogout, LogoutModal } = useLogout();
  const [activeSection, setActiveSection] = React.useState('profile');
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  // Profile State
  const [name, setName] = React.useState(user?.name || '');

  // Notifications State
  const [prefs, setPrefs] = React.useState<AdminNotificationPrefs>({
    newSubmissions: true,
    closingDigest: true,
    auditLog: false,
  });

  React.useEffect(() => {
    if (user) {
      getNotificationPrefs(user.id).then(saved => {
        if (saved) setPrefs(saved);
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    await updateUserProfile(user.id, { name });
    await updateNotificationPrefs(user.id, prefs);
    setSaving(false);
    
    // Show toast
    setToast("Settings saved successfully.");
    setTimeout(() => setToast(null), 3000);
  };

  const getInitials = (n: string) => {
    return n.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'AD';
  };

  const adminRoleLabel = user?.adminRole === 'super_admin' ? 'Super Admin' : 'Moderator';

  return (
    <>
      {LogoutModal}
      <SectionedFormPage
        title="Admin Settings"
        description="Manage your administrator profile and preferences."
        sections={SECTIONS}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        footerLeft={
          toast && (
            <div className="text-[13px] text-safe animate-in fade-in slide-in-from-bottom-2">
              {toast}
            </div>
          )
        }
        footerActions={
          <Button onClick={handleSave} disabled={saving} className="gap-2 px-8">
            <IconDeviceFloppy className="w-4 h-4" /> Save Changes
          </Button>
        }
      >
          
          <section id="profile" className="flex flex-col gap-6 scroll-mt-24">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Profile</h2>
            
            <div className="flex items-center gap-4 bg-surface-2 p-4 rounded-card border border-border w-fit">
              <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-white font-semibold text-lg shrink-0">
                {getInitials(name)}
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-text-primary">{name || "Admin"}</span>
                <span className="text-[12px] text-text-secondary">{user?.email}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-xl">
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">Full Name</label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Admin User" />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">Email (Read Only)</label>
                <Input value={user?.email || ''} readOnly className="bg-surface-2 text-text-secondary opacity-70 cursor-not-allowed" />
              </div>
            </div>
            
            <div className="max-w-xl">
              <label className="block text-[12px] font-medium text-text-secondary mb-1">Assigned Role</label>
              <div className="mt-1">
                 <Badge variant="neutral">{adminRoleLabel}</Badge>
              </div>
              <p className="text-[11px] text-text-muted mt-2">Roles determine your access level across the admin platform.</p>
            </div>
          </section>

          <section id="notifications" className="flex flex-col gap-6 scroll-mt-24">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Notification Preferences</h2>
            <div className="flex flex-col gap-6 max-w-xl">
              
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[14px] font-medium text-text-primary">New submission alerts</span>
                  <span className="text-[12px] text-text-secondary mt-0.5">Alerts when new items enter the moderation queue.</span>
                </div>
                <Toggle checked={prefs.newSubmissions} onCheckedChange={(v) => setPrefs(p => ({ ...p, newSubmissions: v }))} />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[14px] font-medium text-text-primary">Listings closing digest</span>
                  <span className="text-[12px] text-text-secondary mt-0.5">A weekly summary of listings approaching their deadline.</span>
                </div>
                <Toggle checked={prefs.closingDigest} onCheckedChange={(v) => setPrefs(p => ({ ...p, closingDigest: v }))} />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[14px] font-medium text-text-primary">Audit log summary</span>
                  <span className="text-[12px] text-text-secondary mt-0.5">Weekly digest of high-impact administrative actions.</span>
                </div>
                <Toggle checked={prefs.auditLog} onCheckedChange={(v) => setPrefs(p => ({ ...p, auditLog: v }))} />
              </div>

            </div>
          </section>

          <section id="account" className="flex flex-col gap-6 scroll-mt-24">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Account</h2>
            <div className="flex flex-col gap-4 max-w-xl">
              <div className="flex items-center justify-between p-4 rounded-card bg-surface-2 border border-border">
                <div className="flex flex-col gap-1">
                  <span className="text-[13px] text-text-secondary">Account Status</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-text-primary">{user?.email}</span>
                    <Badge variant="safe">Active</Badge>
                  </div>
                </div>
              </div>

              <div className="text-[12px] text-text-muted mt-2">
                <p>You're using demo credentials — this is a local development preview.</p>
              </div>

              <div className="mt-4">
                <Button variant="danger" onClick={triggerLogout} className="w-fit">Log Out</Button>
              </div>
            </div>
          </section>

      </SectionedFormPage>
    </>
  );
}
