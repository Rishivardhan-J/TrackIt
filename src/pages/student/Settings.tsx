import * as React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { updateUserProfile, updateNotificationPrefs, getNotificationPrefs } from "../../lib/dataService";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { Toggle } from "../../components/ui/Toggle";
import { Badge } from "../../components/ui/Badge";
import { IconDeviceFloppy } from "@tabler/icons-react";
import type { StudentNotificationPrefs } from "../../types";
import { SectionedFormPage } from "../../components/layout/SectionedFormPage";
import { useLogout } from "../../hooks/useLogout";

const SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'account', label: 'Account' }
];

const BRANCH_OPTIONS = [
  { label: 'Computer Science', value: 'CSE' },
  { label: 'Electronics', value: 'ECE' },
  { label: 'Mechanical', value: 'ME' },
  { label: 'Civil', value: 'CE' },
  { label: 'IT', value: 'IT' },
];

const GRAD_YEAR_OPTIONS = [
  { label: '2024', value: '2024' },
  { label: '2025', value: '2025' },
  { label: '2026', value: '2026' },
  { label: '2027', value: '2027' },
  { label: '2028', value: '2028' },
];

export function Settings() {
  const { user } = useAuth();
  const { triggerLogout, LogoutModal } = useLogout();
  const [activeSection, setActiveSection] = React.useState('profile');
  const [saving, setSaving] = React.useState(false);
  const [toast, setToast] = React.useState<string | null>(null);

  // Profile State
  const [name, setName] = React.useState(user?.name || '');
  const [college, setCollege] = React.useState((user as any)?.college || '');
  const [branch, setBranch] = React.useState((user as any)?.branch || '');
  const [gradYear, setGradYear] = React.useState((user as any)?.graduationYear || '');

  // Notifications State
  const [prefs, setPrefs] = React.useState<StudentNotificationPrefs>({
    deadlineReminders: true,
    interviewReminders: true,
    weeklyDigest: false,
    moderationUpdates: true,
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
    await updateUserProfile(user.id, { name, college, branch, graduationYear: gradYear });
    await updateNotificationPrefs(user.id, prefs);
    setSaving(false);
    
    // Show toast
    setToast("Settings saved successfully.");
    setTimeout(() => setToast(null), 3000);
  };

  const getInitials = (n: string) => {
    return n.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'ST';
  };

  return (
    <>
      {LogoutModal}
      <SectionedFormPage
        title="Settings"
        description="Manage your profile, preferences, and account."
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
                <span className="font-medium text-text-primary">{name || "Student"}</span>
                <span className="text-[12px] text-text-secondary">{user?.email}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-xl">
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">Full Name</label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Jane Doe" />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">Email (Read Only)</label>
                <Input value={user?.email || ''} readOnly className="bg-surface-2 text-text-secondary opacity-70 cursor-not-allowed" />
              </div>
            </div>
            <div className="max-w-xl">
              <label className="block text-[12px] font-medium text-text-secondary mb-1">College / University</label>
              <Input value={college} onChange={e => setCollege(e.target.value)} placeholder="e.g. Indian Institute of Technology" />
            </div>
            <div className="grid grid-cols-2 gap-4 max-w-xl">
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">Branch</label>
                <Select value={branch} onChange={e => setBranch(e.target.value)}>
                  <option value="" disabled>Select branch</option>
                  {BRANCH_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </Select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">Graduation Year</label>
                <Select value={gradYear} onChange={e => setGradYear(e.target.value)}>
                  <option value="" disabled>Select year</option>
                  {GRAD_YEAR_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </Select>
              </div>
            </div>
          </section>

          <section id="notifications" className="flex flex-col gap-6 scroll-mt-24">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Notification Preferences</h2>
            <div className="flex flex-col gap-6 max-w-xl">
              
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[14px] font-medium text-text-primary">Deadline reminders</span>
                  <span className="text-[12px] text-text-secondary mt-0.5">Alerts 48h before tracked opportunities close.</span>
                </div>
                <Toggle checked={prefs.deadlineReminders} onCheckedChange={(v) => setPrefs(p => ({ ...p, deadlineReminders: v }))} />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[14px] font-medium text-text-primary">Interview reminders</span>
                  <span className="text-[12px] text-text-secondary mt-0.5">Alerts for upcoming interviews in your pipeline.</span>
                </div>
                <Toggle checked={prefs.interviewReminders} onCheckedChange={(v) => setPrefs(p => ({ ...p, interviewReminders: v }))} />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[14px] font-medium text-text-primary">Weekly digest</span>
                  <span className="text-[12px] text-text-secondary mt-0.5">A summary of new opportunities matching your tags.</span>
                </div>
                <Toggle checked={prefs.weeklyDigest} onCheckedChange={(v) => setPrefs(p => ({ ...p, weeklyDigest: v }))} />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[14px] font-medium text-text-primary">Moderation updates</span>
                  <span className="text-[12px] text-text-secondary mt-0.5">Updates when your submitted opportunities are approved or rejected.</span>
                </div>
                <Toggle checked={prefs.moderationUpdates} onCheckedChange={(v) => setPrefs(p => ({ ...p, moderationUpdates: v }))} />
              </div>

            </div>
          </section>

          <section id="account" className="flex flex-col gap-6 scroll-mt-24">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Account</h2>
            <div className="flex flex-col gap-4 max-w-xl">
              <div className="flex items-center justify-between p-4 rounded-card bg-surface-2 border border-border">
                <div className="flex flex-col gap-1">
                  <span className="text-[13px] text-text-secondary">Current Role</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-text-primary">{user?.email}</span>
                    <Badge variant="neutral">Student</Badge>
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
