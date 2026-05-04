export interface UserMessage {
  id: string;
  content: string;
  timestamp: number;
  userId?: string;
}

export interface AgentResponse {
  content: string;
  confidence: number;
  source?: string;
  emotion?: 'happy' | 'neutral' | 'frustrated' | 'angry';
}

export interface KnowledgeItem {
  id: string;
  content: string;
  category: string;
  keywords: string[];
  embedding?: number[];
}

export interface IntentClassification {
  intent: string;
  confidence: number;
  entities: Record<string, string>;
}
