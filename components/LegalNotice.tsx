
import React, { useState } from 'react';

interface LegalNoticeProps {
  notices: {
    EN: string;
    HI: string;
    MR: string;
  };
}

const LegalNotice: React.FC<LegalNoticeProps> = ({ notices }) => {
  const [activeLang, setActiveLang] = useState<'EN' | 'HI' | 'MR'>('EN');
  const [copied, setCopied] = useState(false);

  const currentContent = notices[activeLang];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Legal Notice Draft - NyayaMitra</title>
            <style>
              body { font-family: sans-serif; padding: 40px; line-height: 1.6; }
              .notice { white-space: pre-wrap; border: 1px solid #ccc; padding: 20px; }
            </style>
          </head>
          <body>
            <div class="notice">${currentContent}</div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-6">
      <div className="bg-slate-900 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <i className="fa-solid fa-file-contract text-amber-400"></i>
          Draft Legal Notice
        </h3>
        
        <div className="flex bg-slate-800 rounded-lg p-1">
          {(['EN', 'HI', 'MR'] as const).map(lang => (
            <button
              key={lang}
              onClick={() => setActiveLang(lang)}
              className={`px-3 py-1 text-xs rounded transition ${
                activeLang === lang ? 'bg-amber-500 text-slate-900 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button 
            onClick={handleCopy}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded transition flex items-center gap-2"
          >
            <i className={`fa-solid ${copied ? 'fa-check text-green-400' : 'fa-copy'}`}></i>
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button 
            onClick={handlePrint}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded transition flex items-center gap-2"
          >
            <i className="fa-solid fa-print"></i>
            Print
          </button>
        </div>
      </div>
      <div className="p-6 bg-slate-50">
        <pre className={`whitespace-pre-wrap font-mono text-sm text-slate-800 leading-relaxed bg-white p-4 border border-slate-200 rounded ${activeLang !== 'EN' ? 'hindi-text' : ''}`}>
          {currentContent}
        </pre>
        <p className="mt-4 text-xs text-slate-500 italic">
          Disclaimer: This is an AI-generated draft in {activeLang === 'EN' ? 'English' : activeLang === 'HI' ? 'Hindi' : 'Marathi'}. Please consult with a legal professional before formalizing.
        </p>
      </div>
    </div>
  );
};

export default LegalNotice;
