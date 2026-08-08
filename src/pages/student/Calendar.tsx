import * as React from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, startOfWeek, endOfWeek, addMonths, subMonths, isSameDay } from "date-fns";
import { useTracked } from "../../contexts/TrackedContext";
import { OrgBadge } from "../../components/ui/OrgBadge";
import { Card } from "../../components/ui/Card";
import { Skeleton } from "../../components/ui/Skeleton";
import { IconChevronLeft, IconChevronRight, IconX } from "@tabler/icons-react";
import { cn } from "../../lib/utils";

export function StudentCalendar() {
  const { tracked, loading } = useTracked();
  const [currentDate, setCurrentDate] = React.useState(new Date());
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);

  if (loading) {
    return (
      <div className="flex flex-col gap-6 max-w-6xl mx-auto h-full pb-12">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  // Map events
  const eventsByDate = new Map<string, any[]>();
  
  tracked.forEach(t => {
    // Deadline event
    const dStr = format(new Date(t.opportunity.deadline), 'yyyy-MM-dd');
    const dArr = eventsByDate.get(dStr) || [];
    dArr.push({ type: 'deadline', item: t });
    eventsByDate.set(dStr, dArr);

    // Interview event
    if (t.status === 'interview' && t.interviewDate) {
      const iStr = format(new Date(t.interviewDate), 'yyyy-MM-dd');
      const iArr = eventsByDate.get(iStr) || [];
      iArr.push({ type: 'interview', item: t });
      eventsByDate.set(iStr, iArr);
    }
  });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const goToday = () => setCurrentDate(new Date());

  const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const selectedEvents = selectedDate ? eventsByDate.get(format(selectedDate, 'yyyy-MM-dd')) || [] : [];

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto h-full pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Calendar</h1>
          <p className="text-[14px] text-text-secondary mt-1">Deadlines and interviews at a glance.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <button onClick={goToday} className="text-[13px] font-medium text-text-secondary hover:text-text-primary">Today</button>
          <div className="flex items-center bg-surface-2 rounded-btn border border-border">
            <button onClick={prevMonth} className="p-1.5 hover:bg-surface-3 transition-colors text-text-secondary">
              <IconChevronLeft className="w-5 h-5" />
            </button>
            <div className="px-4 text-[14px] font-semibold min-w-[120px] text-center">
              {format(currentDate, 'MMMM yyyy')}
            </div>
            <button onClick={nextMonth} className="p-1.5 hover:bg-surface-3 transition-colors text-text-secondary">
              <IconChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <Card className="flex flex-col overflow-hidden bg-surface-1 border-border">
        <div className="grid grid-cols-7 border-b border-border bg-surface-2/50">
          {WEEKDAYS.map(day => (
            <div key={day} className="py-2 text-center text-[12px] font-medium text-text-secondary uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 auto-rows-[minmax(100px,1fr)]">
          {days.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const events = eventsByDate.get(dateStr) || [];
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isCurrMonth = isSameMonth(day, currentDate);
            const isDayToday = isToday(day);

            return (
              <div 
                key={dateStr}
                onClick={() => setSelectedDate(day)}
                className={cn(
                  "p-2 border-r border-b border-border/50 transition-colors cursor-pointer flex flex-col gap-1 overflow-hidden",
                  !isCurrMonth && "bg-surface-2/30 opacity-60",
                  isSelected ? "bg-accent/10 border-accent/30" : "hover:bg-surface-2",
                  isDayToday && "ring-1 ring-inset ring-accent"
                )}
              >
                <div className="flex justify-between items-start">
                  <span className={cn(
                    "text-[13px] font-medium w-6 h-6 flex items-center justify-center rounded-full",
                    isDayToday ? "bg-accent text-accent-fg" : "text-text-primary"
                  )}>
                    {format(day, 'd')}
                  </span>
                </div>
                
                <div className="flex flex-col gap-1 mt-1 overflow-y-auto">
                  {events.slice(0, 3).map((ev, i) => (
                    <div 
                      key={i} 
                      className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 truncate font-medium",
                        ev.type === 'deadline' ? "bg-danger-bg text-danger" : "bg-warn-bg text-warn"
                      )}
                    >
                      <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", ev.type === 'deadline' ? "bg-danger" : "bg-warn")} />
                      {ev.item.opportunity.orgName}
                    </div>
                  ))}
                  {events.length > 3 && (
                    <div className="text-[10px] text-text-muted px-1">+{events.length - 3} more</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {selectedDate && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40" onClick={() => setSelectedDate(null)} />
          <div className="fixed top-0 right-0 h-full w-full max-w-sm bg-surface-1 border-l border-border z-50 flex flex-col shadow-2xl animate-in slide-in-from-right-8 duration-200 ease-out">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="font-semibold text-text-primary">
                {isToday(selectedDate) ? 'Today' : format(selectedDate, 'EEEE, MMM do')}
              </h3>
              <button onClick={() => setSelectedDate(null)} className="text-text-muted hover:text-text-primary">
                <IconX className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
              {selectedEvents.length === 0 ? (
                <div className="text-[13px] text-text-secondary text-center py-12">No events scheduled.</div>
              ) : (
                selectedEvents.map((ev, i) => (
                  <div key={i} className="flex flex-col gap-3 p-4 rounded-card border border-border bg-surface-2">
                    <div className="flex items-center justify-between">
                      <span className={cn(
                        "text-[10px] font-medium px-2 py-0.5 rounded uppercase tracking-wider",
                        ev.type === 'deadline' ? "bg-danger-bg text-danger" : "bg-warn-bg text-warn"
                      )}>
                        {ev.type === 'deadline' ? 'Deadline' : 'Interview'}
                      </span>
                      <span className="text-[12px] text-text-muted tabular-nums">
                        {format(new Date(ev.type === 'deadline' ? ev.item.opportunity.deadline : ev.item.interviewDate!), 'h:mm a')}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <OrgBadge name={ev.item.opportunity.orgName} size="md" />
                      <div>
                        <div className="text-[14px] font-semibold text-text-primary">{ev.item.opportunity.title}</div>
                        <div className="text-[13px] text-text-secondary">{ev.item.opportunity.orgName}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
