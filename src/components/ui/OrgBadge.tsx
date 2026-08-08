import * as React from "react";
import { cn } from "../../lib/utils";

export interface OrgBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  size?: 'sm' | 'md' | 'lg';
}

const colors = [
  'bg-blue-500/10 text-blue-500',
  'bg-emerald-500/10 text-emerald-500',
  'bg-violet-500/10 text-violet-500',
  'bg-amber-500/10 text-amber-500',
  'bg-rose-500/10 text-rose-500',
  'bg-cyan-500/10 text-cyan-500',
];

function getHash(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

function OrgBadge({ name, size = 'md', className, ...props }: OrgBadgeProps) {
  const initials = name.substring(0, 2).toUpperCase();
  const colorClass = colors[getHash(name) % colors.length];

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-badge font-semibold",
        colorClass,
        {
          'h-6 w-6 text-[10px]': size === 'sm',
          'h-8 w-8 text-[12px]': size === 'md',
          'h-12 w-12 text-[16px] rounded-xl': size === 'lg',
        },
        className
      )}
      {...props}
    >
      {initials}
    </div>
  )
}

export { OrgBadge }
