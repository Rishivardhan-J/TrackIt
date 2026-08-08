import * as React from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import type { CompensationType } from "../../types";
import { getOpportunityById, createOpportunity, updateOpportunity, approveSubmission } from "../../lib/dataService";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Textarea } from "../../components/ui/Textarea";
import { SegmentedControl } from "../../components/ui/SegmentedControl";
import { MultiSelect } from "../../components/ui/MultiSelect";
import { IconArrowLeft, IconDeviceFloppy, IconSend } from "@tabler/icons-react";
import { cn } from "../../lib/utils";

const SECTIONS = [
  { id: 'basic', label: 'Basic Info' },
  { id: 'details', label: 'Details & Comp' },
  { id: 'logistics', label: 'Logistics' }
];

const TAG_OPTIONS = ['SDE', 'ML', 'Design', 'Web3', 'Core', 'Data', 'Product', 'Growth', 'Hardware'];

export function PostOpportunity() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state?.prefill;
  const submissionId = location.state?.prefill?.id;
  
  const [loading, setLoading] = React.useState(!!id);
  const [saving, setSaving] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState('basic');

  // Form State
  const [type, setType] = React.useState<'internship' | 'hackathon'>('internship');
  const [title, setTitle] = React.useState('');
  const [orgName, setOrgName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [eligibility, setEligibility] = React.useState('');
  
  const [stipendAmount, setStipendAmount] = React.useState('');
  const [isUnpaid, setIsUnpaid] = React.useState(false);
  const [prizeTotal, setPrizeTotal] = React.useState('');
  
  const [deadline, setDeadline] = React.useState('');
  const [link, setLink] = React.useState('');
  
  const [locationType, setLocationType] = React.useState<'remote' | 'onsite' | 'hybrid'>('remote');
  const [city, setCity] = React.useState('');
  const [tags, setTags] = React.useState<string[]>([]);
  
  const [duration, setDuration] = React.useState('');
  const [teamSize, setTeamSize] = React.useState('');

  const [publishScheduled, setPublishScheduled] = React.useState(false);
  const [publishAt, setPublishAt] = React.useState('');

  React.useEffect(() => {
    if (id) {
      getOpportunityById(id).then(opp => {
        if (opp) {
          setType(opp.type);
          setTitle(opp.title);
          setOrgName(opp.orgName);
          setDescription(opp.description);
          setEligibility(opp.eligibility);
          if (opp.type === 'internship') {
            setStipendAmount(opp.compensation.amount || '');
            setIsUnpaid(opp.compensation.type === 'unpaid');
            setDuration(opp.duration || '');
          } else {
            setPrizeTotal(opp.compensation.amount || '');
            setTeamSize(opp.teamSize || '');
          }
          // Input type="datetime-local" needs YYYY-MM-DDThh:mm format
          setDeadline(new Date(opp.deadline).toISOString().slice(0, 16));
          setLink(opp.link || '');
          setLocationType(opp.location.type as 'remote' | 'onsite' | 'hybrid');
          setCity(opp.location.city || '');
          setTags(opp.tags);
          if (opp.publishAt) {
            setPublishScheduled(true);
            setPublishAt(new Date(opp.publishAt).toISOString().slice(0, 16));
          }
        }
        setLoading(false);
      });
    } else if (prefill) {
      const opp = prefill;
      setType(opp.type);
      setTitle(opp.title);
      setOrgName(opp.orgName);
      setDescription(opp.description);
      setEligibility(opp.eligibility);
      if (opp.type === 'internship') {
        setStipendAmount(opp.compensation.amount || '');
        setIsUnpaid(opp.compensation.type === 'unpaid');
        setDuration(opp.duration || '');
      } else {
        setPrizeTotal(opp.compensation.amount || '');
        setTeamSize(opp.teamSize || '');
      }
      setDeadline(new Date(opp.deadline).toISOString().slice(0, 16));
      setLink(opp.link || '');
      setLocationType(opp.location.type as 'remote' | 'onsite' | 'hybrid');
      setCity(opp.location.city || '');
      setTags(opp.tags);
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, [id, prefill]);

  const handleSave = async (status: 'draft' | 'live') => {
    setSaving(true);
    
    // Basic validation
    if (!title || !orgName || !deadline || !link) {
      alert("Title, Org Name, Deadline, and Link are required.");
      setSaving(false);
      return;
    }

    const oppData = {
      title,
      orgName,
      type,
      description,
      eligibility,
      compensation: {
        type: (isUnpaid ? 'unpaid' : 'paid') as CompensationType,
        amount: type === 'internship' ? (isUnpaid ? undefined : stipendAmount) : prizeTotal
      },
      location: { type: locationType, city: locationType !== 'remote' ? city : undefined },
      deadline: new Date(deadline).toISOString(),
      link,
      tags,
      duration: type === 'internship' ? duration : undefined,
      teamSize: type === 'hackathon' ? teamSize : undefined,
      status,
      publishAt: publishScheduled && publishAt ? new Date(publishAt).toISOString() : undefined
    };

    if (id) {
      await updateOpportunity(id, oppData);
    } else if (submissionId) {
      await approveSubmission(submissionId, oppData);
    } else {
      await createOpportunity(oppData);
    }
    
    navigate('/admin');
  };

  if (loading) return <div className="p-8 text-text-secondary text-[13px]">Loading form...</div>;

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full pb-24 relative">
      <Link to="/admin" className="inline-flex items-center gap-2 text-[13px] text-text-secondary hover:text-text-primary transition-colors w-fit">
        <IconArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>

      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
            {id ? 'Edit Opportunity' : 'Post New Opportunity'}
          </h1>
          <p className="text-[14px] text-text-secondary mt-1">Fill out the details below to publish to the student platform.</p>
        </div>
      </div>

      <div className="flex gap-8 items-start relative mt-4">
        {/* Sticky Left Rail Nav */}
        <div className="w-48 sticky top-24 hidden md:flex flex-col gap-1">
          {SECTIONS.map(sec => (
            <button
              key={sec.id}
              onClick={() => {
                setActiveSection(sec.id);
                document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={cn(
                "text-left px-3 py-2 rounded text-[13px] font-medium transition-colors",
                activeSection === sec.id ? "bg-surface-2 text-text-primary" : "text-text-secondary hover:text-text-primary"
              )}
            >
              {sec.label}
            </button>
          ))}
        </div>

        {/* Scrollable Form */}
        <div className="flex-1 flex flex-col gap-10">
          
          <section id="basic" className="flex flex-col gap-6 scroll-mt-24">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Basic Info</h2>
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">Opportunity Type</label>
                <SegmentedControl 
                  options={[{ label: 'Internship', value: 'internship' }, { label: 'Hackathon', value: 'hackathon' }]}
                  value={type}
                  onChange={setType}
                  className="w-full max-w-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-text-secondary mb-1">Title</label>
                  <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. SDE Intern" required />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-text-secondary mb-1">Organization Name</label>
                  <Input value={orgName} onChange={e => setOrgName(e.target.value)} placeholder="e.g. Google" required />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">Description (Markdown Supported)</label>
                <Textarea 
                  value={description} 
                  onChange={e => setDescription(e.target.value)} 
                  placeholder="Describe the opportunity..."
                  className="min-h-[200px]"
                />
              </div>
            </div>
          </section>

          <section id="details" className="flex flex-col gap-6 scroll-mt-24">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Details & Compensation</h2>
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">Eligibility Criteria</label>
                <Textarea 
                  value={eligibility} 
                  onChange={e => setEligibility(e.target.value)} 
                  placeholder="e.g. 2025/2026 Batch, CGPA > 8.0"
                  className="min-h-[100px]"
                />
              </div>
              
              <div className="overflow-hidden transition-all duration-300">
                {type === 'internship' ? (
                  <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[12px] font-medium text-text-secondary">Stipend (per month)</label>
                        <label className="text-[11px] flex items-center gap-1.5 cursor-pointer text-text-muted">
                          <input type="checkbox" checked={isUnpaid} onChange={e => setIsUnpaid(e.target.checked)} className="accent-accent" />
                          Unpaid
                        </label>
                      </div>
                      <Input 
                        value={stipendAmount} 
                        onChange={e => setStipendAmount(e.target.value)} 
                        placeholder="e.g. ₹50,000" 
                        disabled={isUnpaid}
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-text-secondary mb-1">Duration</label>
                      <Input value={duration} onChange={e => setDuration(e.target.value)} placeholder="e.g. 8 weeks, 6 months" />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                    <div>
                      <label className="block text-[12px] font-medium text-text-secondary mb-1">Total Prize Pool</label>
                      <Input value={prizeTotal} onChange={e => setPrizeTotal(e.target.value)} placeholder="e.g. $10,000" />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-text-secondary mb-1">Team Size</label>
                      <Input value={teamSize} onChange={e => setTeamSize(e.target.value)} placeholder="e.g. 1-4 members" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section id="logistics" className="flex flex-col gap-6 scroll-mt-24">
            <h2 className="text-lg font-semibold border-b border-border pb-2">Logistics</h2>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-text-secondary mb-1">Application Link</label>
                  <Input value={link} onChange={e => setLink(e.target.value)} placeholder="https://..." type="url" required />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-text-secondary mb-1">Deadline (IST)</label>
                  <Input value={deadline} onChange={e => setDeadline(e.target.value)} type="datetime-local" required />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-medium text-text-secondary mb-1">Location Type</label>
                  <SegmentedControl 
                    options={[
                      { label: 'Remote', value: 'remote' }, 
                      { label: 'Onsite', value: 'onsite' }, 
                      { label: 'Hybrid', value: 'hybrid' }
                    ]}
                    value={locationType}
                    onChange={setLocationType}
                  />
                </div>
                {locationType !== 'remote' && (
                  <div className="animate-in fade-in slide-in-from-top-2">
                    <label className="block text-[12px] font-medium text-text-secondary mb-1">City</label>
                    <Input value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Bangalore, India" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-medium text-text-secondary mb-1">Tags</label>
                <MultiSelect 
                  options={TAG_OPTIONS} 
                  value={tags} 
                  onChange={setTags} 
                  placeholder="Select applicable domains..."
                />
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-4 p-4 rounded-card bg-surface-2 border border-border">
            <label className="flex items-center gap-2 text-[13px] font-medium text-text-primary cursor-pointer">
              <input type="checkbox" checked={publishScheduled} onChange={e => setPublishScheduled(e.target.checked)} className="accent-accent" />
              Schedule Publication
            </label>
            {publishScheduled && (
              <div className="pl-6 animate-in fade-in slide-in-from-top-2">
                <Input value={publishAt} onChange={e => setPublishAt(e.target.value)} type="datetime-local" className="max-w-xs" />
                <p className="text-[11px] text-text-muted mt-1">The listing will remain hidden until this time.</p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface-1/80 backdrop-blur-md border-t border-border flex justify-end z-50">
        <div className="flex gap-4 w-full max-w-6xl mx-auto px-4 md:px-8">
          <div className="flex-1" />
          <Button variant="secondary" onClick={() => handleSave('draft')} disabled={saving} className="gap-2">
            <IconDeviceFloppy className="w-4 h-4" /> Save as Draft
          </Button>
          <Button onClick={() => handleSave('live')} disabled={saving} className="gap-2 px-8">
            <IconSend className="w-4 h-4" /> {publishScheduled ? 'Schedule' : 'Publish'}
          </Button>
        </div>
      </div>

    </div>
  );
}
