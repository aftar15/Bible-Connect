
export interface Book {
  name: string;
  chapters: number;
}

export interface Verse {
  verse: number;
  text: string;
}

export interface CrossReference {
  verse: string;
  text: string;
  explanation: string;
}

export interface ScienceFact {
  title: string;
  verse: string;
  verseText: string;
  scientificExplanation: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export enum AppView {
  BIBLE_EXPLORER = 'Bible Explorer',
  SCIENCE_IN_BIBLE = 'Science in Bible',
  IMAGE_GENERATOR = 'Image Generator',
  CHAT = 'Chat',
}
