import * as React from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'safe' | 'warn' | 'danger' | 'neutral';
}

function Badge({ className, variant = 'neutral', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-badge px-2 py-0.5 text-[11px] font-medium transition-colors focus:outline-none",
        {
          'bg-safe-bg text-safe': variant === 'safe',
          'bg-warn-bg text-warn': variant === 'warn',
          'bg-danger-bg text-danger': variant === 'danger',
          'bg-surface-3 text-text-secondary': variant === 'neutral',
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
