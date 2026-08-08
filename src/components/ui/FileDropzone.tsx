import * as React from "react";
import { cn } from "../../lib/utils";
import { IconUpload } from "@tabler/icons-react";

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  className?: string;
}

export function FileDropzone({ onFileSelect, accept, className }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div 
      className={cn(
        "border-2 border-dashed rounded-card flex flex-col items-center justify-center p-8 transition-colors cursor-pointer",
        isDragging ? "border-accent bg-accent/5" : "border-border hover:border-text-muted bg-surface-2",
        className
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleChange} 
        accept={accept}
      />
      <div className="w-12 h-12 rounded-full bg-surface-3 flex items-center justify-center text-text-muted mb-4 group-hover:bg-surface-4 transition-colors">
        <IconUpload className="w-6 h-6" />
      </div>
      <p className="text-[14px] font-medium text-text-primary mb-1">Click to upload or drag and drop</p>
      <p className="text-[12px] text-text-secondary">CSV files only</p>
    </div>
  );
}
