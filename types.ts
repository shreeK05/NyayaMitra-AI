
export interface LegalResponse {
  englishAnalysis: string;
  hindiAnalysis: string;
  marathiAnalysis: string;
  suggestedAction: string;
  draftNoticeEN: string;
  draftNoticeHI: string;
  draftNoticeMR: string;
}

export interface HistoryItem {
  id: string;
  query: string;
  response: LegalResponse;
  timestamp: number;
  hasDocument: boolean;
}

export type AppLanguage = 'EN' | 'HI' | 'MR';
