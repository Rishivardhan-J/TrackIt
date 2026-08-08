import * as React from "react";
import { cn } from "../../lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[80px] w-full rounded-input border border-border bg-surface-2 px-3 py-2 text-[13px] text-text-primary ring-offset-bg placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-line disabled:cursor-not-allowed disabled:opacity-50 transition-colors hover:border-border-strong",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
