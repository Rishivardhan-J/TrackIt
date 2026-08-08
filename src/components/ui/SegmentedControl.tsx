import { cn } from "../../lib/utils";

interface SegmentedControlProps<T extends string> {
  options: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string>({ options, value, onChange, className }: SegmentedControlProps<T>) {
  return (
    <div className={cn("flex bg-surface-2 p-1 rounded-btn border border-border relative", className)}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            "flex-1 text-[13px] font-medium py-1.5 rounded transition-all duration-200 z-10",
            value === opt.value ? "text-text-primary shadow-sm" : "text-text-secondary hover:text-text-primary"
          )}
        >
          {opt.label}
        </button>
      ))}
      <div 
        className="absolute top-1 bottom-1 bg-surface-3 rounded shadow-sm transition-all duration-200 ease-out pointer-events-none"
        style={{
          width: `calc(${100 / options.length}% - 4px)`,
          left: `calc(${(options.findIndex(o => o.value === value) * (100 / options.length))}% + 2px)`
        }}
      />
    </div>
  );
}
