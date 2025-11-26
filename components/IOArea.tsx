import React, { useState, useEffect } from 'react';
import { ArrowRight, Copy, Check, Eraser } from 'lucide-react';

interface IOAreaProps {
  lookupMap: Map<string, string> | null;
  reverseMode: boolean;
}

export const IOArea: React.FC<IOAreaProps> = ({ lookupMap, reverseMode }) => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({ total: 0, found: 0 });

  const inputLabel = reverseMode ? 'Input (ASINs)' : 'Input (SPCs)';
  const outputLabel = reverseMode ? 'Output (SPCs)' : 'Output (ASINs)';
  const placeholder = reverseMode 
    ? "Paste ASINs here...\nB001234567\nB009876543" 
    : "Paste SPCs here...\nSPC001\nSPC002";

  useEffect(() => {
    if (!lookupMap || !input) {
      setOutput('');
      setStats({ total: 0, found: 0 });
      return;
    }

    const lines = input.split(/\r?\n/);
    let foundCount = 0;
    
    const results = lines.map(line => {
      // Trim whitespace from the query key for accurate matching
      const key = line.trim();
      
      // If line is empty, return empty
      if (!key) return '';

      // Look up
      const match = lookupMap.get(key);
      if (match) {
        foundCount++;
        return match;
      }
      return ''; // Return empty string for no match
    });

    setStats({ total: lines.length, found: foundCount });
    const resultText = results.join('\n');
    setOutput(resultText);

  }, [input, lookupMap, reverseMode]);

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
      <div className="flex-1 flex flex-col min-h-[300px] bg-slate-50/30">
        <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500 uppercase">{outputLabel}</span>
            <div className="flex items-center gap-3">
                 {input && (
                    <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded">
                        Match Rate: {Math.round((stats.found / (stats.total || 1)) * 100)}%
                    </span>
                 )}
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
                    {copied ? 'Copied!' : 'Copy Result'}
                </button>
            </div>
        </div>
        <textarea
          readOnly
          className="flex-1 w-full p-4 resize-none bg-slate-50/50 focus:outline-none font-mono text-sm leading-6 text-slate-700"
          placeholder="Results will appear here..."
          value={output}
        />
         <div className="bg-white px-4 py-2 border-t border-slate-100 text-xs text-slate-400 text-right">
          {stats.found} found / {stats.total} total
        </div>
      </div>
    </div>
  );
};