import * as React from "react";
import { cn } from "../../lib/utils";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-12 text-center", className)}>
      <div className="w-12 h-12 bg-surface-2 text-text-muted rounded-full flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-[14px] font-medium text-text-primary mb-1">{title}</h3>
      <p className="text-[13px] text-text-secondary max-w-sm mb-6">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
