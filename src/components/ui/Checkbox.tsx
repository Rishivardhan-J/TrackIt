import * as React from "react";
import { cn } from "../../lib/utils";
import { IconCheck } from "@tabler/icons-react";

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  onCheckedChange?: (checked: boolean) => void;
}

export function Checkbox({ className, onCheckedChange, checked, ...props }: CheckboxProps) {
  return (
    <div className={cn("relative flex items-center justify-center w-4 h-4 shrink-0 rounded-[4px] border transition-colors", checked ? "bg-accent border-accent" : "bg-surface-2 border-border hover:border-border-strong", className)}>
      <input type="checkbox" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" checked={checked} onChange={(e) => onCheckedChange?.(e.target.checked)} {...props} />
      {checked && <IconCheck className="w-3 h-3 text-accent-fg pointer-events-none" stroke={3} />}
    </div>
  );
}
