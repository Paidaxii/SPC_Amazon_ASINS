import React, { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';

interface DropzoneProps {
  onFileAccepted: (file: File) => void;
  disabled?: boolean;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFileAccepted, disabled }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileAccepted(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileAccepted(e.target.files[0]);
    }
  };

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative group cursor-pointer rounded-lg border-2 border-dashed transition-all duration-200 ease-in-out
        flex flex-col items-center justify-center py-12 px-4
        ${disabled ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed' : 
          isDragOver ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx, .xls, .txt, .csv"
        className="hidden"
        disabled={disabled}
        onChange={handleInputChange}
      />
      
      <div className={`p-4 rounded-full bg-slate-100 mb-4 transition-colors ${isDragOver ? 'bg-indigo-100 text-indigo-600' : 'text-slate-500 group-hover:text-indigo-600'}`}>
        <UploadCloud className="w-8 h-8" />
      </div>
      
      <div className="text-center">
        <p className="text-sm font-medium text-slate-900">
          <span className="text-indigo-600 hover:underline">Click to upload</span> or drag and drop
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Excel (.xlsx), Text (.txt), CSV
        </p>
      </div>
    </div>
  );
};