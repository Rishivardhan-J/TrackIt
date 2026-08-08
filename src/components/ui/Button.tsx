import * as React from "react";
import { cn } from "../../lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-btn font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-line disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          {
            'bg-accent text-white hover:bg-accent/90': variant === 'primary',
            'bg-surface-2 text-text-primary hover:bg-surface-3 border border-border': variant === 'secondary',
            'hover:bg-surface-2 text-text-primary': variant === 'ghost',
            'bg-danger text-white hover:bg-danger/90': variant === 'danger',
            'h-8 px-3 text-[12px]': size === 'sm',
            'h-10 px-4 py-2 text-[13px]': size === 'md',
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
