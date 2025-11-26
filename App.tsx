import React, { useState, useCallback, useMemo } from 'react';
import { FileSpreadsheet, AlertCircle, CheckCircle2, ArrowRightLeft, FileText, ClipboardList, Download } from 'lucide-react';
import { Dropzone } from './components/Dropzone';
import { IOArea } from './components/IOArea';
import { parseReferenceFile, parseTextData, createLookupMap } from './utils/excelParser';

const App: React.FC = () => {
  // Raw Data State
  const [rawData, setRawData] = useState<string[][]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  
  // UI State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reverseMode, setReverseMode] = useState(false);
  const [inputType, setInputType] = useState<'file' | 'paste'>('file');
  const [pasteContent, setPasteContent] = useState('');

  // Derived State: The lookup map based on direction and data
  const lookupMap = useMemo(() => {
    if (rawData.length === 0) return null;
    return createLookupMap(rawData, reverseMode);
  }, [rawData, reverseMode]);

  const handleFileProcess = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const data = await parseReferenceFile(file);
      setRawData(data);
      setFileName(file.name);
      setInputType('file'); // Ensure UI stays on file view
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process file');
      setRawData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handlePasteProcess = useCallback(() => {
    if (!pasteContent.trim()) {
       setError("Please paste some data first");
       return;
    }
    setLoading(true);
    try {
      const data = parseTextData(pasteContent);
      setRawData(data);
      setFileName("Pasted Data");
      setError(null);
    } catch (err) {
      setError('Failed to parse pasted data');
      setRawData([]);
    } finally {
      setLoading(false);
    }
  }, [pasteContent]);

  const clearData = () => {
    setRawData([]);
    setFileName(null);
    setPasteContent('');
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg shadow-sm">
              <ArrowRightLeft className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              Data Matcher
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Direction Toggle */}
             <button
              onClick={() => setReverseMode(!reverseMode)}
              className={`
                flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                ${reverseMode ? 'bg-orange-50 text-orange-700 ring-1 ring-orange-200' : 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200'}
              `}
            >
              <span className={`px-1.5 rounded ${!reverseMode ? 'bg-white shadow-sm' : 'opacity-50'}`}>SPC → ASIN</span>
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span className={`px-1.5 rounded ${reverseMode ? 'bg-white shadow-sm' : 'opacity-50'}`}>ASIN → SPC</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Step 1: Reference Data Input */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-4">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs">1</span>
                Load Reference Table
              </h2>
              <a
                href="https://www.kdocs.cn/l/ca2cd52L3tXE"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline bg-indigo-50 px-2 py-1 rounded border border-indigo-100 transition-colors"
              >
                <Download className="w-3 h-3" />
                下载表格
              </a>
            </div>
            
            {/* Input Type Switcher */}
            <div className="flex bg-slate-200/60 p-1 rounded-lg">
                <button
                    onClick={() => setInputType('file')}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${inputType === 'file' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <FileText className="w-3.5 h-3.5" /> File
                </button>
                <button
                    onClick={() => setInputType('paste')}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${inputType === 'paste' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    <ClipboardList className="w-3.5 h-3.5" /> Direct Paste
                </button>
            </div>
          </div>
          
          <div className="p-6">
            {!fileName ? (
              <>
                {inputType === 'file' ? (
                  <Dropzone onFileAccepted={handleFileProcess} disabled={loading} />
                ) : (
                  <div className="space-y-3">
                      <textarea
                        value={pasteContent}
                        onChange={(e) => setPasteContent(e.target.value)}
                        placeholder="Paste your reference data here... (Col A | Col B | Col C for images)"
                        className="w-full h-40 p-3 bg-slate-50 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-indigo-400 focus:bg-white text-sm font-mono resize-none"
                      />
                      <div className="flex justify-end">
                          <button 
                            onClick={handlePasteProcess}
                            disabled={!pasteContent.trim() || loading}
                            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                             Load Data
                          </button>
                      </div>
                  </div>
                )}

                {loading && (
                  <div className="mt-4 text-center text-sm text-indigo-600 animate-pulse">
                    Processing data...
                  </div>
                )}

                {error && (
                  <div className="mt-4 p-4 bg-red-50 rounded-lg flex items-start gap-3 text-red-700 text-sm">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}
              </>
            ) : (
               <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                 <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                    <div>
                        <div className="text-sm font-medium text-slate-900">{fileName}</div>
                        <div className="text-xs text-slate-500">{lookupMap?.size.toLocaleString()} records indexed</div>
                    </div>
                 </div>
                 <button 
                   onClick={clearData}
                   className="text-xs font-medium px-3 py-1.5 bg-white border border-red-200 text-red-600 rounded hover:bg-red-50 transition-colors"
                 >
                   Change Data
                 </button>
               </div>
            )}
          </div>
        </section>

        {/* Step 2: Query Area */}
        <section className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-300 ${!lookupMap ? 'opacity-50 pointer-events-none grayscale-[0.5]' : 'opacity-100'}`}>
          <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
             <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs">2</span>
              Batch Query ({reverseMode ? 'ASIN → SPC' : 'SPC → ASIN'})
            </h2>
            {lookupMap && (
                <span className="text-xs text-slate-500">
                    Mode: <strong className="text-slate-700">{reverseMode ? 'Reverse' : 'Normal'}</strong>
                </span>
            )}
          </div>
          
          <div className="p-0">
            <IOArea lookupMap={lookupMap} reverseMode={reverseMode} />
          </div>
        </section>

      </main>
    </div>
  );
};

export default App;