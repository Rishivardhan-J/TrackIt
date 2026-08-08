import * as React from "react";
import { cn } from "../../lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded bg-surface-3", className)}
      {...props}
    />
  );
}

export function SkeletonText({ className, lines = 1 }: { className?: string; lines?: number }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn("h-4 w-full", i === lines - 1 && lines > 1 ? "w-2/3" : "")} />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn("p-5 rounded-card bg-surface-2 border border-border flex flex-col gap-4", className)}>
      <div className="flex justify-between items-start">
        <SkeletonText lines={2} className="w-2/3" />
        <Skeleton className="w-12 h-6 rounded-full" />
      </div>
      <Skeleton className="w-full h-12 mt-2" />
      <div className="flex gap-2 mt-4">
        <Skeleton className="w-16 h-6 rounded-full" />
        <Skeleton className="w-16 h-6 rounded-full" />
      </div>
    </div>
  );
}

export function SkeletonRow({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-4 py-3", className)}>
      <Skeleton className="w-8 h-8 rounded-full shrink-0" />
      <SkeletonText lines={1} className="w-1/3" />
      <SkeletonText lines={1} className="w-1/4" />
      <div className="flex-1" />
      <Skeleton className="w-16 h-6 rounded" />
    </div>
  );
}
