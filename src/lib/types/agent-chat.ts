export interface AgentCard {
  title: string;
  color: string;
  borderColor?: string;
  items: string[];
}

export interface AgentChatMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  cards?: AgentCard[];
  suggestions?: string[];
}

export interface AgentSource {
  label: string;
  iconBg: string;
  iconColor: string;
}

export interface AgentRecentConvo {
  label: string;
  dotColor: string;
  time: string;
}
