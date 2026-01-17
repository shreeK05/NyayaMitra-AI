
import React, { useState, useRef, useEffect } from 'react';
import { getLegalAdvice } from './services/geminiService';
import { LegalResponse, HistoryItem, AppLanguage } from './types';
import AnalysisTabs from './components/AnalysisTabs';
import LegalNotice from './components/LegalNotice';
import VoicePlayer from './components/VoicePlayer';

const App: React.FC = () => {
  const [query, setQuery] = useState('');
  const [outputLanguage, setOutputLanguage] = useState<AppLanguage>('EN');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeItem, setActiveItem] = useState<HistoryItem | null>(null);
  const [selectedFile, setSelectedFile] = useState<{ data: string; mimeType: string } | null>(null);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeItem) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeItem, isLoading]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64Data = (reader.result as string).split(',')[1];
        setSelectedFile({
          data: base64Data,
          mimeType: file.type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() && !selectedFile) return;

    setIsLoading(true);
    setError(null);
    setActiveItem(null);

    try {
      const result = await getLegalAdvice(query || "Please analyze this document.", selectedFile || undefined);
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        query: query || "Document Analysis",
        response: result,
        timestamp: Date.now(),
        hasDocument: !!selectedFile
      };
      setHistory(prev => [newItem, ...prev]);
      setActiveItem(newItem);
      setQuery('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExample = (text: string) => {
    setQuery(text);
  };

  const getAnalysisForAudio = (res: LegalResponse) => {
    if (outputLanguage === 'HI') return res.hindiAnalysis;
    if (outputLanguage === 'MR') return res.marathiAnalysis;
    return res.englishAnalysis;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
      {/* Header */}
      <header className="bg-slate-900 text-white py-4 shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500 p-2 rounded-lg shadow-inner">
              <i className="fa-solid fa-scale-balanced text-slate-900 text-xl"></i>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">NyayaMitra</h1>
              <p className="text-slate-400 text-[10px] font-medium uppercase tracking-wider">AI Legal Assistant for India</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-xl">
            {(['EN', 'HI', 'MR'] as const).map(lang => (
              <button
                key={lang}
                onClick={() => setOutputLanguage(lang)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  outputLanguage === lang 
                  ? 'bg-amber-500 text-slate-900 shadow-md scale-105' 
                  : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'EN' ? 'English' : lang === 'HI' ? 'हिंदी' : 'मराठी'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
        {/* Hero Section */}
        {!activeItem && !isLoading && (
          <div className="text-center mb-10 animate-in fade-in duration-700">
            <h2 className="text-3xl font-extrabold text-slate-800 mb-4">How can I help you today?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto mb-8">
              Analyze documents or describe your situation. NyayaMitra provides professional advice and legal notices in three languages.
            </p>
          </div>
        )}

        {/* Input Form with Document Upload */}
        <section className="bg-white p-6 rounded-2xl shadow-xl border border-slate-200 mb-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Explain your legal issue or ask a question:</label>
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ex: My landlord is refusing to return my security deposit..."
                className="w-full p-4 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none min-h-[100px] text-slate-800 transition-all resize-none"
                disabled={isLoading}
              />
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-center">
              <div className="flex-grow w-full">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Upload Legal Document (Image/Notice):</label>
                <div className="relative group">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                    id="doc-upload"
                  />
                  <label
                    htmlFor="doc-upload"
                    className={`flex items-center justify-center gap-3 p-4 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                      selectedFile 
                        ? 'border-green-400 bg-green-50 text-green-700' 
                        : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    <i className={`fa-solid ${selectedFile ? 'fa-file-circle-check' : 'fa-cloud-arrow-up'} text-xl`}></i>
                    <span className="font-medium text-sm">
                      {selectedFile ? 'Document Selected' : 'Analyze a document/photo'}
                    </span>
                    {selectedFile && (
                      <button 
                        type="button"
                        onClick={(e) => { e.preventDefault(); setSelectedFile(null); if(fileInputRef.current) fileInputRef.current.value = ''; }}
                        className="ml-auto text-green-700 hover:text-red-500"
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    )}
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || (!query.trim() && !selectedFile)}
                className={`w-full md:w-auto px-10 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
                  isLoading || (!query.trim() && !selectedFile)
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
                }`}
              >
                {isLoading ? (
                  <><i className="fa-solid fa-spinner fa-spin"></i> Processing...</>
                ) : (
                  <><i className="fa-solid fa-gavel"></i> Get Analysis</>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Results Area */}
        {activeItem && !isLoading && (
          <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
            {/* Suggested Action & Voice */}
            <div className="bg-amber-50 border-2 border-amber-200 p-6 rounded-2xl shadow-sm flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
              <div>
                <h3 className="text-amber-800 font-bold flex items-center gap-2 mb-2 uppercase tracking-wide text-xs">
                  <i className="fa-solid fa-bolt"></i>
                  Recommended Immediate Action
                </h3>
                <p className="text-slate-800 text-lg font-medium">
                  {activeItem.response.suggestedAction}
                </p>
              </div>
              <VoicePlayer 
                text={getAnalysisForAudio(activeItem.response)} 
                lang={outputLanguage} 
              />
            </div>

            {/* Analysis Tabs */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <i className="fa-solid fa-magnifying-glass-chart text-blue-600"></i>
                Detailed Legal Analysis
              </h3>
              <AnalysisTabs 
                english={activeItem.response.englishAnalysis}
                hindi={activeItem.response.hindiAnalysis}
                marathi={activeItem.response.marathiAnalysis}
              />
            </div>

            {/* Notice Templates */}
            <LegalNotice notices={{
              EN: activeItem.response.draftNoticeEN,
              HI: activeItem.response.draftNoticeHI,
              MR: activeItem.response.draftNoticeMR
            }} />

            <div ref={bottomRef} className="h-10" />
          </div>
        )}

        {/* History Section */}
        {!isLoading && history.length > 0 && (
          <section className="mt-12 border-t border-slate-200 pt-8">
            <h3 className="text-slate-500 font-bold uppercase text-xs tracking-widest mb-4">Previous Consultations</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveItem(item)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col gap-1 ${
                    activeItem?.id === item.id 
                      ? 'bg-blue-50 border-blue-400 shadow-md ring-2 ring-blue-100' 
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-bold uppercase">
                      {new Date(item.timestamp).toLocaleDateString()}
                    </span>
                    {item.hasDocument && (
                      <span className="bg-green-100 text-green-700 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase">
                        Doc Analyzed
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-800 line-clamp-1">{item.query}</p>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm mb-2">
            &copy; {new Date().getFullYear()} NyayaMitra - Legal Aid for Every Indian
          </p>
          <div className="flex justify-center gap-4 text-[10px] text-slate-400 font-bold uppercase">
            <span>Terms of Use</span>
            <span>•</span>
            <span>Privacy Policy</span>
            <span>•</span>
            <span>Contact Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
