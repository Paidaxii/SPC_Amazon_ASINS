import React, { useState, useEffect, useMemo } from 'react';
import { ArrowRight, Copy, Check, Eraser, LayoutGrid, FileText, Image as ImageIcon } from 'lucide-react';
import { LookupResult } from '../utils/excelParser';

interface IOAreaProps {
  lookupMap: Map<string, LookupResult> | null;
  reverseMode: boolean;
}

interface ProcessedResult {
    key: string;
    value: string;
    image?: string;
    found: boolean;
}

export const IOArea: React.FC<IOAreaProps> = ({ lookupMap, reverseMode }) => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);
  
  // View Control
  const [viewMode, setViewMode] = useState<'text' | 'preview'>('text');
  const [includeImageInText, setIncludeImageInText] = useState(false);

  const inputLabel = reverseMode ? 'Input (ASINs)' : 'Input (SPCs)';
  const outputLabel = reverseMode ? 'Output (SPCs)' : 'Output (ASINs)';
  const placeholder = reverseMode 
    ? "Paste ASINs here...\nB001234567\nB009876543" 
    : "Paste SPCs here...\nSPC001\nSPC002";

  // Process data
  const results: ProcessedResult[] = useMemo(() => {
    if (!lookupMap || !input) return [];

    const lines = input.split(/\r?\n/);
    return lines.map(line => {
        const key = line.trim();
        if (!key) return { key: '', value: '', found: false };

        const match = lookupMap.get(key);
        if (match) {
            return { key, value: match.value, image: match.image, found: true };
        }
        return { key, value: '', found: false };
    });
  }, [input, lookupMap]);

  // Statistics
  const stats = useMemo(() => {
      const nonEmptyLines = input.split(/\r?\n/).filter(l => l.trim()).length;
      const foundCount = results.filter(r => r.found).length;
      return { total: nonEmptyLines, found: foundCount };
  }, [input, results]);

  // Generate text output whenever results or settings change
  useEffect(() => {
    const textOutput = results.map(r => {
        if (!r.found) return ''; // Empty line for no match
        if (includeImageInText && r.image) {
            return `${r.value}\t${r.image}`;
        }
        return r.value;
    }).join('\n');
    setOutput(textOutput);
  }, [results, includeImageInText]);

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleClear = () => {
      setInput('');
  }

  return (
    <div className="flex flex-col md:flex-row h-[600px] divide-y md:divide-y-0 md:divide-x divide-slate-200">
      {/* Input Column */}
      <div className="flex-1 flex flex-col min-h-[300px]">
        <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500 uppercase">{inputLabel}</span>
            <button 
                onClick={handleClear}
                className="text-xs flex items-center gap-1 text-slate-400 hover:text-slate-600 transition-colors"
                title="Clear input"
            >
                <Eraser className="w-3 h-3" /> Clear
            </button>
        </div>
        <textarea
          className="flex-1 w-full p-4 resize-none focus:outline-none focus:bg-indigo-50/10 font-mono text-sm leading-6"
          placeholder={placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
        />
        <div className="bg-white px-4 py-2 border-t border-slate-100 text-xs text-slate-400 text-right">
          {input ? `${input.split(/\r?\n/).length} lines` : '0 lines'}
        </div>
      </div>

      {/* Action / Divider for Mobile */}
      <div className="md:hidden bg-slate-100 p-2 flex justify-center items-center text-slate-400">
        <ArrowRight className="w-4 h-4 rotate-90" />
      </div>

      {/* Output Column */}
      <div className="flex-1 flex flex-col min-h-[300px] bg-slate-50/30 overflow-hidden">
        {/* Header */}
        <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex justify-between items-center">
             <div className="flex items-center gap-3">
                 <span className="text-xs font-semibold text-slate-500 uppercase">{outputLabel}</span>
                 {/* View Toggles */}
                 <div className="flex bg-slate-200/60 p-0.5 rounded-md">
                    <button
                        onClick={() => setViewMode('text')}
                        className={`p-1 rounded-sm transition-all ${viewMode === 'text' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        title="Text View"
                    >
                        <FileText className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={() => setViewMode('preview')}
                        className={`p-1 rounded-sm transition-all ${viewMode === 'preview' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        title="Visual Preview"
                    >
                        <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                 </div>
             </div>

            <div className="flex items-center gap-3">
                 {/* Stats */}
                 {input && (
                    <span className="hidden sm:inline text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded">
                        {Math.round((stats.found / (stats.total || 1)) * 100)}% Match
                    </span>
                 )}
                 
                 {/* Copy Button */}
                <button
                    onClick={handleCopy}
                    disabled={!output}
                    className={`
                        flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition-all
                        ${copied 
                            ? 'bg-green-600 text-white shadow-sm ring-1 ring-green-600' 
                            : 'bg-white text-indigo-600 border border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 shadow-sm'}
                        ${!output && 'opacity-50 cursor-not-allowed grayscale'}
                    `}
                >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Copied' : 'Copy'}
                </button>
            </div>
        </div>
        
        {/* Toolbar for Text Mode */}
        {viewMode === 'text' && (
            <div className="bg-white border-b border-slate-100 px-4 py-1.5 flex items-center gap-2">
                 <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none hover:text-indigo-600">
                    <input 
                        type="checkbox" 
                        checked={includeImageInText}
                        onChange={(e) => setIncludeImageInText(e.target.checked)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5"
                    />
                    Append Image Link (Column C)
                 </label>
            </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-slate-50/50">
            {viewMode === 'text' ? (
                <textarea
                    readOnly
                    className="w-full h-full p-4 resize-none bg-transparent focus:outline-none font-mono text-sm leading-6 text-slate-700"
                    placeholder="Results will appear here..."
                    value={output}
                />
            ) : (
                <div className="p-4 grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {results.map((item, idx) => {
                        if (!item.key) return null; // Skip empty lines
                        return (
                            <div key={idx} className={`
                                group relative flex flex-col bg-white rounded-lg border shadow-sm transition-all overflow-hidden
                                ${item.found ? 'border-slate-200 hover:border-indigo-300 hover:shadow-md' : 'border-red-100 bg-red-50/10'}
                            `}>
                                {/* Image Area */}
                                <div className="aspect-square bg-slate-100 relative flex items-center justify-center overflow-hidden">
                                    {item.found && item.image ? (
                                        <img 
                                            src={item.image} 
                                            alt={item.value} 
                                            className="w-full h-full object-contain p-2 mix-blend-multiply group-hover:scale-105 transition-transform duration-300" 
                                            loading="lazy"
                                        />
                                    ) : (
                                        <ImageIcon className={`w-8 h-8 ${item.found ? 'text-slate-300' : 'text-red-200'}`} />
                                    )}
                                    
                                    {!item.found && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-red-50/50 backdrop-blur-[1px]">
                                            <span className="text-xs font-bold text-red-500 bg-red-100 px-2 py-1 rounded-full">Not Found</span>
                                        </div>
                                    )}
                                </div>

                                {/* Details */}
                                <div className="p-2.5 flex flex-col gap-1">
                                    <div className="flex items-center justify-between">
                                        <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                                            Result
                                        </div>
                                    </div>
                                    <div className={`font-mono font-medium text-sm truncate ${item.found ? 'text-slate-900' : 'text-red-400'}`}>
                                        {item.found ? item.value : '-'}
                                    </div>
                                     <div className="pt-1 mt-1 border-t border-slate-100 flex items-center justify-between">
                                        <span className="text-[10px] text-slate-400 truncate max-w-[80px]" title={item.key}>
                                            Input: {item.key}
                                        </span>
                                        {item.image && (
                                            <a 
                                                href={item.image} 
                                                target="_blank" 
                                                rel="noopener noreferrer" 
                                                className="text-[10px] text-indigo-500 hover:text-indigo-700 hover:underline"
                                            >
                                                View Source
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                    {results.length === 0 && (
                         <div className="col-span-full flex flex-col items-center justify-center py-12 text-slate-400">
                             <p>No inputs to preview</p>
                         </div>
                    )}
                </div>
            )}
        </div>

         <div className="bg-white px-4 py-2 border-t border-slate-100 text-xs text-slate-400 text-right">
          {stats.found} found / {stats.total} total
        </div>
      </div>
    </div>
  );
};
