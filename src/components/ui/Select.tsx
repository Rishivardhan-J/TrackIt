import * as React from "react";
import { cn } from "../../lib/utils";
import { IconChevronDown } from "@tabler/icons-react";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          className={cn(
            "flex h-10 w-full appearance-none rounded-input border border-border bg-surface-2 px-3 py-2 text-[13px] text-text-primary ring-offset-bg placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-line disabled:cursor-not-allowed disabled:opacity-50 transition-colors hover:border-border-strong",
            className
          )}
          ref={ref}
          {...props}
        >
          {children}
        </select>
        <IconChevronDown className="pointer-events-none absolute right-3 top-2.5 h-5 w-5 text-text-muted" />
      </div>
    )
  }
)
Select.displayName = "Select"

export { Select }
