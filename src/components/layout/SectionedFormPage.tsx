import * as React from "react";
import { cn } from "../../lib/utils";

interface SectionedFormPageProps {
  title: string;
  description: string;
  backLink?: React.ReactNode;
  sections: { id: string; label: string }[];
  activeSection: string;
  onSectionChange: (id: string) => void;
  children: React.ReactNode;
  footerActions: React.ReactNode;
  footerLeft?: React.ReactNode;
}

export function SectionedFormPage({
  title,
  description,
  backLink,
  sections,
  activeSection,
  onSectionChange,
  children,
  footerActions,
  footerLeft
}: SectionedFormPageProps) {
  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto pb-32 relative">
      {backLink && (
        <div className="w-fit">
          {backLink}
        </div>
      )}

      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
            {title}
          </h1>
          <p className="text-[14px] text-text-secondary mt-1">
            {description}
          </p>
        </div>
      </div>

      <div className="flex gap-8 items-start relative mt-4">
        {/* Sticky Left Rail Nav */}
        <div className="w-48 sticky top-24 hidden md:flex flex-col gap-1">
          {sections.map(sec => (
            <button
              key={sec.id}
              onClick={() => {
                onSectionChange(sec.id);
                document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={cn(
                "text-left px-3 py-2 rounded text-[13px] font-medium transition-colors",
                activeSection === sec.id ? "bg-surface-2 text-text-primary" : "text-text-secondary hover:text-text-primary"
              )}
            >
              {sec.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 flex flex-col gap-10">
          {children}
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface-1/80 backdrop-blur-md border-t border-border flex justify-end z-50">
        <div className="flex gap-4 w-full max-w-6xl mx-auto px-4 md:px-8 items-center">
          <div className="flex-1 flex items-center">
            {footerLeft}
          </div>
          {footerActions}
        </div>
      </div>
    </div>
  );
}
