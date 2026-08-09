import * as React from "react";
import { cn } from "../../lib/utils";

interface DropdownProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: "left" | "right";
}

export function Dropdown({ trigger, children, align = "right" }: DropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  // Clone trigger to add ref, aria attributes, and click handler
  const triggerElement = React.isValidElement(trigger) 
    ? React.cloneElement(trigger as React.ReactElement, {
        ref: triggerRef,
        "aria-haspopup": "true",
        "aria-expanded": isOpen,
        onClick: (e: React.MouseEvent) => {
          const t = trigger as React.ReactElement<any>;
          if (t.props && typeof t.props.onClick === 'function') {
             t.props.onClick(e);
          }
          setIsOpen(!isOpen);
        },
      } as React.HTMLAttributes<HTMLElement>)
    : trigger;

  return (
    <div className="relative inline-block text-left" ref={containerRef}>
      {triggerElement}
      
      {isOpen && (
        <div
          className={cn(
            "absolute z-[100] mt-2 w-56 origin-top-right rounded-card bg-surface-1 border border-border shadow-2xl overflow-hidden",
            "animate-in fade-in zoom-in-95 duration-150 ease-out",
            align === "right" ? "right-0" : "left-0"
          )}
          onClick={() => setIsOpen(false)} // Any click inside closes the dropdown
        >
          <div className="py-1">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

export function DropdownItem({
  children,
  icon: Icon,
  danger,
  onClick,
  className
}: {
  children: React.ReactNode;
  icon?: React.ElementType;
  danger?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left flex items-center gap-3 px-4 py-2 text-[13px] font-medium transition-colors",
        danger 
          ? "text-danger hover:text-danger hover:bg-danger-bg" 
          : "text-text-secondary hover:text-text-primary hover:bg-surface-2",
        className
      )}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
}

export function DropdownDivider() {
  return <div className="h-px bg-border my-1" />;
}
