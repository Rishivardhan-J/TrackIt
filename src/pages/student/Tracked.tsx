import * as React from "react";
import { Link } from "react-router-dom";
import { useTracked } from "../../contexts/TrackedContext";
import type { PipelineStatus } from "../../types";
import { DndContext, DragOverlay, closestCorners, useSensor, useSensors, PointerSensor } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Card } from "../../components/ui/Card";
import { OrgBadge } from "../../components/ui/OrgBadge";
import { CountdownBadge } from "../../components/ui/CountdownBadge";
import { Button } from "../../components/ui/Button";
import { Textarea } from "../../components/ui/Textarea";
import { SkeletonCard } from "../../components/ui/Skeleton";
import { IconLayoutKanban, IconList, IconX, IconTrash, IconGripVertical } from "@tabler/icons-react";
import { cn } from "../../lib/utils";

const COLUMNS: { id: PipelineStatus, label: string }[] = [
  { id: 'interested', label: 'Interested' },
  { id: 'applied', label: 'Applied' },
  { id: 'interview', label: 'Interview' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'rejected', label: 'Rejected' },
];

export function TrackedKanban() {
  const { tracked, updateStatus, updateNotes, remove, loading } = useTracked();
  const [view, setView] = React.useState<'kanban' | 'list'>(() => (localStorage.getItem('trackit_view') as any) || 'kanban');
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [selectedCard, setSelectedCard] = React.useState<string | null>(null);

  // Debounced notes
  const [notesDraft, setNotesDraft] = React.useState("");
  
  React.useEffect(() => {
    localStorage.setItem('trackit_view', view);
  }, [view]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const handleDragStart = (e: any) => setActiveId(e.active.id);
  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    
    // Find what column we dropped into. 
    // It could be directly over a column id, or over a sortable item which belongs to a column.
    const activeItem = tracked.find(t => t.id === active.id);
    if (!activeItem) return;

    let targetStatus: PipelineStatus;
    if (COLUMNS.some(c => c.id === over.id)) {
      targetStatus = over.id as PipelineStatus;
    } else {
      const overItem = tracked.find(t => t.id === over.id);
      if (!overItem) return;
      targetStatus = overItem.status;
    }

    if (activeItem.status !== targetStatus) {
      updateStatus(activeItem.id, targetStatus);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 h-full pb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-full">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex flex-col gap-3">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ))}
        </div>
      </div>
    );
  }
  
  if (tracked.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4 max-w-6xl mx-auto h-full">
        <h2 className="text-xl font-semibold">Your pipeline is empty</h2>
        <p className="text-text-secondary text-[14px]">Start tracking opportunities to build your pipeline.</p>
        <Link to="/student/opportunities">
          <Button className="mt-4">Browse Opportunities</Button>
        </Link>
      </div>
    );
  }

  const activeOpp = tracked.find(t => t.id === activeId);
  const selectedOpp = tracked.find(t => t.id === selectedCard);

  const renderSidePanel = () => {
    if (!selectedOpp) return null;
    return (
      <>
        <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setSelectedCard(null)} />
        <div className="fixed top-0 right-0 h-full w-full max-w-sm bg-surface-1 border-l border-border z-50 flex flex-col shadow-2xl animate-in slide-in-from-right-8 duration-200 ease-out">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="font-semibold text-text-primary">Details & Notes</h3>
            <button onClick={() => setSelectedCard(null)} className="text-text-muted hover:text-text-primary">
              <IconX className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6">
            <div className="flex gap-3 items-start">
              <OrgBadge name={selectedOpp.opportunity.orgName} size="md" />
              <div>
                <h4 className="text-[15px] font-semibold text-text-primary">{selectedOpp.opportunity.title}</h4>
                <div className="text-[13px] text-text-secondary">{selectedOpp.opportunity.orgName}</div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[12px] font-medium text-text-secondary uppercase tracking-wider">Private Notes</label>
              <Textarea 
                className="min-h-[150px] text-[13px]" 
                placeholder="Jot down interview details, contacts, or thoughts here..."
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                onBlur={() => updateNotes(selectedOpp.id, notesDraft)}
              />
              <span className="text-[11px] text-text-muted">Notes autosave when you click away.</span>
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-border">
              <Button 
                variant="secondary" 
                className="w-full justify-between hover:bg-danger-bg hover:text-danger hover:border-danger transition-colors"
                onClick={() => {
                  if(confirm("Are you sure you want to stop tracking this?")) {
                    remove(selectedOpp.id);
                    setSelectedCard(null);
                  }
                }}
              >
                Remove from pipeline <IconTrash className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto h-full pb-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">My Pipeline</h1>
          <p className="text-[14px] text-text-secondary mt-1">Manage your applications and interviews.</p>
        </div>
        <div className="flex items-center bg-surface-2 p-1 rounded-btn border border-border">
          <button
            onClick={() => setView('kanban')}
            className={cn("px-3 py-1.5 rounded text-[13px] flex items-center gap-2 font-medium transition-colors", view === 'kanban' ? 'bg-surface-3 text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary')}
          >
            <IconLayoutKanban className="w-4 h-4" /> Kanban
          </button>
          <button
            onClick={() => setView('list')}
            className={cn("px-3 py-1.5 rounded text-[13px] flex items-center gap-2 font-medium transition-colors", view === 'list' ? 'bg-surface-3 text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary')}
          >
            <IconList className="w-4 h-4" /> List
          </button>
        </div>
      </div>

      {view === 'kanban' ? (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4 h-full min-h-[600px] snap-x">
            {COLUMNS.map(col => (
              <KanbanColumn 
                key={col.id} 
                id={col.id} 
                title={col.label} 
                items={tracked.filter(t => t.status === col.id)} 
                onSelect={(id) => {
                  const t = tracked.find(x => x.id === id);
                  if (t) {
                    setNotesDraft(t.notes);
                    setSelectedCard(id);
                  }
                }}
              />
            ))}
          </div>
          <DragOverlay>
            {activeOpp ? <KanbanCard item={activeOpp} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="bg-surface-1 border border-border rounded-card overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-2 border-b border-border text-[12px] uppercase tracking-wider text-text-secondary">
                <th className="p-4 font-medium">Opportunity</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Deadline</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tracked.map(t => (
                <tr key={t.id} className="border-b border-border/50 hover:bg-surface-2/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <OrgBadge name={t.opportunity.orgName} size="sm" />
                      <div>
                        <div className="text-[14px] font-medium text-text-primary">{t.opportunity.title}</div>
                        <div className="text-[12px] text-text-secondary">{t.opportunity.orgName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex px-2 py-1 bg-surface-3 text-[11px] font-medium rounded uppercase tracking-wider">{t.status}</span>
                  </td>
                  <td className="p-4">
                    <CountdownBadge deadline={t.opportunity.deadline} />
                  </td>
                  <td className="p-4 text-right">
                    <Button variant="secondary" size="sm" onClick={() => { setNotesDraft(t.notes); setSelectedCard(t.id); }}>
                      Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {renderSidePanel()}
    </div>
  );
}

// Kanban Sub-components

import { useDroppable } from "@dnd-kit/core";

function KanbanColumn({ id, title, items, onSelect }: { id: string, title: string, items: any[], onSelect: (id:string)=>void }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  
  return (
    <div className="flex flex-col w-[300px] shrink-0 snap-center">
      <div className="flex items-center justify-between mb-3 px-1">
        <h3 className="text-[14px] font-semibold text-text-secondary uppercase tracking-wider">{title}</h3>
        <span className="text-[12px] font-medium text-text-muted bg-surface-2 px-2 py-0.5 rounded-full">{items.length}</span>
      </div>
      
      <div 
        ref={setNodeRef}
        className={cn(
          "flex-1 flex flex-col gap-3 rounded-card p-2 min-h-[150px] transition-colors border",
          isOver ? "bg-accent-dim/20 border-accent/30" : "bg-surface-2/30 border-transparent"
        )}
      >
        <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
          {items.map(item => (
            <SortableKanbanCard key={item.id} item={item} onSelect={() => onSelect(item.id)} />
          ))}
          {items.length === 0 && !isOver && (
            <div className="text-center py-6 text-[12px] text-text-muted border-2 border-dashed border-border rounded-lg m-1">
              Drop here
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
}

function SortableKanbanCard({ item, onSelect }: { item: any, onSelect: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <KanbanCard item={item} onSelect={onSelect} />
    </div>
  );
}

function KanbanCard({ item, isOverlay, onSelect }: { item: any, isOverlay?: boolean, onSelect?: () => void }) {
  return (
    <Card 
      className={cn(
        "p-3 flex flex-col gap-3 cursor-grab active:cursor-grabbing hover:border-border-strong transition-colors",
        isOverlay && "rotate-2 scale-105 shadow-xl border-accent"
      )}
      onClick={onSelect}
    >
      <div className="flex justify-between items-start">
        <div className="flex gap-2 items-start">
          <OrgBadge name={item.opportunity.orgName} size="sm" />
          <div className="flex flex-col">
            <span className="text-[13px] font-semibold text-text-primary leading-tight line-clamp-2">{item.opportunity.title}</span>
            <span className="text-[11px] text-text-secondary mt-0.5">{item.opportunity.orgName}</span>
          </div>
        </div>
        <IconGripVertical className="w-4 h-4 text-text-muted shrink-0 cursor-grab" />
      </div>
      
      <div className="flex justify-between items-end mt-1">
        <CountdownBadge deadline={item.opportunity.deadline} />
        {item.notes && <span className="w-2 h-2 rounded-full bg-accent" title="Has notes" />}
      </div>
    </Card>
  );
}
