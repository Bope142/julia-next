import { MOCK_AGENT_MESSAGES as MOCK_AGENT_PANEL_MESSAGES } from '@/lib/mock/agent';
import {
  MOCK_AGENT_MESSAGES as MOCK_AGENT_CHAT_MESSAGES,
  MOCK_AGENT_SOURCES,
  MOCK_AGENT_CONVOS,
  MOCK_SUGGESTIONS,
  MOCK_CAPABILITIES,
} from '@/lib/mock/agent-chat';
import { generateMockAgentResponse } from '@/lib/services/ai/agentMock';
import type { AgentMessage, AgentContextType } from '@/lib/types';
import type { AgentChatMessage, AgentSource, AgentRecentConvo } from '@/lib/types';
import type { AgentChatResponse } from '@/lib/services/ai/agentTypes';

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

/**
 * Envoie un message à l'agent Julia et retourne la réponse.
 * - Si USE_API : appelle POST /api/agent/chat
 * - Sinon : génère une réponse mock côté client
 */
export async function sendAgentMessage(
  message: string,
  context: { type: AgentContextType; reportId?: string },
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
): Promise<AgentChatResponse> {
  if (USE_API) {
    const res = await fetch('/api/agent/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, context, history }),
    });

    if (!res.ok) {
      throw new Error(`Agent API error: ${res.status}`);
    }

    return res.json();
  }

  // Mode mock : réponse immédiate sans contexte report
  // (le contexte report n'est pas dispo côté client en mode mock)
  return generateMockAgentResponse(message);
}

export function getAgentPanelMessages(): AgentMessage[] {
  return MOCK_AGENT_PANEL_MESSAGES;
}

export function getAgentChatMessages(): AgentChatMessage[] {
  return MOCK_AGENT_CHAT_MESSAGES;
}

export function getAgentSources(): AgentSource[] {
  return MOCK_AGENT_SOURCES;
}

export function getAgentConversations(): AgentRecentConvo[] {
  return MOCK_AGENT_CONVOS;
}

export function getAgentSuggestions(): string[] {
  return MOCK_SUGGESTIONS;
}

export function getAgentCapabilities(): string[] {
  return MOCK_CAPABILITIES;
}
