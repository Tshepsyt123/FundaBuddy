
export enum AppView {
  CHAT = 'chat',
  LIVE_TUTOR = 'live-tutor',
  DIAGRAMS = 'diagrams',
  PROGRESS = 'progress'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  groundingUrls?: Array<{ title: string; uri: string }>;
  image?: string;
}

export interface GroundingChunk {
  web?: {
    title: string;
    uri: string;
  };
}
