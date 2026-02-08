export interface ArxivPaper {
  id: string;
  title: string;
  summary: string;
  authors: string[];
  published: string;
  updated: string;
  link: string;
  pdfLink?: string;
  category: string[];
}

export interface PaperAnalysis {
  paperId: string;
  summary: string;
  keyTakeaways: string[];
  relevanceScore: number; // 1-10
}

export interface UserSettings {
  email: string;
  keywords: string[];
}

export enum ViewState {
  FEED = 'FEED',
  SAVED = 'SAVED',
  NEWSLETTER = 'NEWSLETTER',
}
