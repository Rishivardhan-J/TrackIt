import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Textarea } from "../components/ui/Textarea";
import { StatCard } from "../components/ui/StatCard";
import { OrgBadge } from "../components/ui/OrgBadge";
import { CountdownBadge } from "../components/ui/CountdownBadge";

export function DevComponents() {
  return (
    <div className="p-8 max-w-4xl mx-auto flex flex-col gap-12 pb-24 text-text-primary bg-bg min-h-screen">
      <div>
        <h1 className="text-2xl font-bold mb-2">UI Primitives</h1>
        <p className="text-[13px] text-text-secondary">Visual QA for Phase 1 design system.</p>
      </div>

      <section>
        <h2 className="text-[14px] font-semibold text-text-muted uppercase tracking-wider mb-4 border-b border-border pb-2">Buttons</h2>
        <div className="flex items-center gap-4">
          <Button variant="primary">Primary Button</Button>
          <Button variant="secondary">Secondary Button</Button>
          <Button variant="ghost">Ghost Button</Button>
          <Button variant="danger">Danger Button</Button>
          <Button size="sm">Small Button</Button>
        </div>
      </section>

      <section>
        <h2 className="text-[14px] font-semibold text-text-muted uppercase tracking-wider mb-4 border-b border-border pb-2">Badges</h2>
        <div className="flex items-center gap-4">
          <Badge variant="neutral">Neutral Status</Badge>
          <Badge variant="safe">Safe Status</Badge>
          <Badge variant="warn">Warning Status</Badge>
          <Badge variant="danger">Danger Status</Badge>
        </div>
      </section>

      <section>
        <h2 className="text-[14px] font-semibold text-text-muted uppercase tracking-wider mb-4 border-b border-border pb-2">Org Badges</h2>
        <div className="flex items-end gap-6">
          <div className="flex flex-col items-center gap-2">
            <OrgBadge name="Google" size="sm" />
            <span className="text-[11px] text-text-muted">Small</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <OrgBadge name="Stripe" size="md" />
            <span className="text-[11px] text-text-muted">Medium</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <OrgBadge name="Vercel" size="lg" />
            <span className="text-[11px] text-text-muted">Large</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <OrgBadge name="Linear" size="lg" />
            <span className="text-[11px] text-text-muted">Linear</span>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-[14px] font-semibold text-text-muted uppercase tracking-wider mb-4 border-b border-border pb-2">Inputs & Forms</h2>
        <div className="max-w-sm flex flex-col gap-4">
          <Input placeholder="Enter something..." />
          <Select>
            <option>Option 1</option>
            <option>Option 2</option>
          </Select>
          <Textarea placeholder="Type your message here..." />
        </div>
      </section>

      <section>
        <h2 className="text-[14px] font-semibold text-text-muted uppercase tracking-wider mb-4 border-b border-border pb-2">Cards & Stats</h2>
        <div className="grid grid-cols-3 gap-6">
          <StatCard 
            label="Active Applications" 
            value="12" 
            subtext={<span className="text-safe">↑ 2 this week</span>} 
          />
          <StatCard 
            label="Interviews Scheduled" 
            value="3" 
            subtext="Next: Google in 2 days" 
          />
          <Card className="p-4 flex flex-col items-start gap-4">
            <div className="flex items-center gap-3">
              <OrgBadge name="Stripe" size="md" />
              <div>
                <h3 className="text-[14px] font-semibold">Frontend Intern</h3>
                <p className="text-[12px] text-text-secondary">Stripe</p>
              </div>
            </div>
            <div className="flex gap-2 w-full justify-between items-center">
              <CountdownBadge deadline={new Date(Date.now() + 40 * 60 * 60 * 1000)} />
              <Button size="sm" variant="secondary">View</Button>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
