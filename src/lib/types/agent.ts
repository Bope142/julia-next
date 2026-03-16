export type AgentContextType = 'GLOBAL' | 'MEETING' | 'REPORT' | 'FOLDER';

export interface AgentContext {
  type: AgentContextType;
  label: string;
  description: string;
  icon: string;
  color: string;
}

export interface AgentMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: string;
  suggestions?: string[];
}

export interface AgentConversation {
  id: string;
  context: AgentContextType;
  messages: AgentMessage[];
  createdAt: string;
}
