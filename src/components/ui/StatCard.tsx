import * as React from "react";
import { cn } from "../../lib/utils";
import { Card } from "./Card";

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  subtext?: React.ReactNode;
}

function StatCard({ label, value, subtext, className, ...props }: StatCardProps) {
  return (
    <Card className={cn("p-4 flex flex-col gap-1", className)} {...props}>
      <span className="text-[12px] font-medium text-text-secondary">{label}</span>
      <div className="text-2xl font-semibold tabular-nums text-text-primary">
        {value}
      </div>
      {subtext && (
        <div className="text-[11px] text-text-muted mt-1">{subtext}</div>
      )}
    </Card>
  )
}

export { StatCard }
