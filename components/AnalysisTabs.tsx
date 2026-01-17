
import React, { useState } from 'react';

interface AnalysisTabsProps {
  english: string;
  hindi: string;
  marathi: string;
}

const AnalysisTabs: React.FC<AnalysisTabsProps> = ({ english, hindi, marathi }) => {
  const [activeTab, setActiveTab] = useState<'EN' | 'HI' | 'MR'>('EN');

  const tabs = [
    { id: 'EN', label: 'English', content: english, icon: '🇺🇸' },
    { id: 'HI', label: 'हिंदी (Hindi)', content: hindi, icon: '🇮🇳' },
    { id: 'MR', label: 'मराठी (Marathi)', content: marathi, icon: '🇮🇳' },
  ];

  return (
    <div className="w-full">
      <div className="flex border-b border-slate-200 mb-4 bg-white rounded-t-xl overflow-hidden">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 py-3 px-4 text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              activeTab === tab.id 
                ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      <div className="p-4 bg-white border border-t-0 border-slate-200 rounded-b-xl shadow-sm min-h-[150px]">
        <div className={`prose prose-slate max-w-none ${activeTab !== 'EN' ? 'hindi-text' : ''}`}>
          <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
            {tabs.find(t => t.id === activeTab)?.content}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AnalysisTabs;
