import * as React from "react";
import { cn } from "../../lib/utils";
import { IconX } from "@tabler/icons-react";

interface MultiSelectProps {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  className?: string;
}

export function MultiSelect({ options, value, onChange, placeholder = "Select...", className }: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);

  const toggle = (opt: string) => {
    if (value.includes(opt)) {
      onChange(value.filter(v => v !== opt));
    } else {
      onChange([...value, opt]);
    }
  };

  return (
    <div className={cn("relative", className)}>
      <div 
        className="flex min-h-9 w-full flex-wrap gap-1 rounded-input border border-border bg-surface-1 px-3 py-1.5 text-[13px] text-text-primary focus-within:border-accent focus-within:ring-1 focus-within:ring-accent transition-all cursor-text"
        onClick={() => setOpen(true)}
      >
        {value.length === 0 && <span className="text-text-muted mt-0.5">{placeholder}</span>}
        {value.map(v => (
          <span key={v} className="inline-flex items-center gap-1 rounded bg-surface-3 px-2 py-0.5 text-[12px] font-medium text-text-primary" onClick={(e) => e.stopPropagation()}>
            {v}
            <button type="button" onClick={(e) => { e.stopPropagation(); toggle(v); }} className="text-text-muted hover:text-text-primary">
              <IconX className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
      
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-card border border-border bg-surface-1 shadow-lg max-h-60 overflow-y-auto p-1">
            {options.map(opt => {
              const isSelected = value.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggle(opt)}
                  className={cn(
                    "w-full text-left px-3 py-1.5 text-[13px] rounded transition-colors",
                    isSelected ? "bg-accent/10 text-accent font-medium" : "text-text-primary hover:bg-surface-2"
                  )}
                >
                  {opt}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  );
}
