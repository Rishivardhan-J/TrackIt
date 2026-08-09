import * as React from "react";
import { cn } from "../../lib/utils";

interface ToggleProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value'> {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export const Toggle = React.forwardRef<HTMLInputElement, ToggleProps>(
  ({ className, checked, onCheckedChange, disabled, ...props }, ref) => {
    return (
      <label
        className={cn(
          "relative inline-flex items-center cursor-pointer",
          disabled && "opacity-50 cursor-not-allowed",
          className
        )}
      >
        <input
          type="checkbox"
          className="sr-only peer"
          ref={ref}
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
          disabled={disabled}
          {...props}
        />
        <div className={cn(
          "w-9 h-5 bg-surface-2 border border-border peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-accent peer-focus:ring-offset-1 peer-focus:ring-offset-bg rounded-full peer transition-colors duration-200 ease-in-out",
          checked && "bg-accent border-accent",
          "after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-text-primary after:rounded-full after:h-4 after:w-4 after:transition-transform after:duration-200 after:ease-in-out",
          checked && "after:translate-x-full after:bg-white"
        )}></div>
      </label>
    );
  }
);

Toggle.displayName = "Toggle";
