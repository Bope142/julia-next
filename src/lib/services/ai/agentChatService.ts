import type { AgentChatRequest, AgentChatResponse, AgentReportContext } from './agentTypes';
import { buildAgentSystemMessage } from './agentPrompts';
import { serializeContextForPrompt } from './agentContextBuilder';
import { generateMockAgentResponse } from './agentMock';
import { getAnthropicClient } from './client';
import type { MemorySearchResult } from '@/lib/services/memory';

/**
 * Traite un message de l'agent conversationnel Julia.
 *
 * - Si ANTHROPIC_API_KEY est défini → appel Claude API
 * - Sinon → réponse mock basée sur mots-clés
 *
 * @param request - Le message et l'historique de conversation
 * @param reportContext - Contexte d'un CR spécifique (mode REPORT)
 * @param memoryResults - Résultats de recherche mémoire (mode GLOBAL)
 */
export async function processAgentChat(
  request: AgentChatRequest,
  reportContext?: AgentReportContext,
  memoryResults?: MemorySearchResult[],
): Promise<AgentChatResponse> {
  const hasApiKey = !!process.env.ANTHROPIC_API_KEY;

  if (hasApiKey) {
    return callClaudeAgent(request, reportContext, memoryResults);
  }

  // Mode mock
  return generateMockAgentResponse(request.message, reportContext);
}

/**
 * Appel réel à Claude API pour le mode conversationnel.
 */
async function callClaudeAgent(
  request: AgentChatRequest,
  reportContext?: AgentReportContext,
  memoryResults?: MemorySearchResult[],
): Promise<AgentChatResponse> {
  const client = getAnthropicClient();

  // Build system message with appropriate context
  let serializedContext: string | undefined;

  if (reportContext) {
    // Mode REPORT: use the specific report context
    serializedContext = serializeContextForPrompt(reportContext);
  } else if (memoryResults && memoryResults.length > 0) {
    // Mode GLOBAL: use memory search results passed from route
    serializedContext = serializeMemoryForPrompt(memoryResults);
    console.log(`[Agent] Injecting ${memoryResults.length} document(s) as memory context`);
  }

  const systemMessage = buildAgentSystemMessage(serializedContext, !!reportContext);

  // Build conversation messages (history + current message)
  const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [];

  // Add conversation history (last 10 messages max)
  const recentHistory = request.history.slice(-10);
  for (const msg of recentHistory) {
    messages.push({ role: msg.role, content: msg.content });
  }

  // Add current user message
  messages.push({ role: 'user', content: request.message });

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: systemMessage,
    messages,
  });

  // Extract text from response
  const textBlock = response.content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    return {
      content: 'Désolé, je n\'ai pas pu traiter votre demande. Veuillez réessayer.',
      suggestions: ['Résume-moi le CR', 'Quelles sont les décisions ?'],
    };
  }

  // Parse JSON from response
  let jsonStr = textBlock.text.trim();

  // Handle potential markdown code blocks
  if (jsonStr.startsWith('```json')) {
    jsonStr = jsonStr.slice(7);
  } else if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.slice(3);
  }
  if (jsonStr.endsWith('```')) {
    jsonStr = jsonStr.slice(0, -3);
  }
  jsonStr = jsonStr.trim();

  try {
    const parsed = JSON.parse(jsonStr) as AgentChatResponse;
    return validateAgentResponse(parsed);
  } catch {
    // If JSON parsing fails, return the raw text as content
    return {
      content: textBlock.text.trim(),
      suggestions: ['Résume-moi le CR', 'Quelles sont les décisions ?'],
    };
  }
}

/**
 * Sérialise les résultats de recherche mémoire en contexte pour Claude.
 */
function serializeMemoryForPrompt(results: MemorySearchResult[]): string {
  const lines: string[] = [];

  lines.push('# MÉMOIRE DOCUMENTAIRE — Résultats de recherche');
  lines.push('');
  lines.push(`${results.length} document(s) pertinent(s) trouvé(s) dans la mémoire de l'entreprise.`);
  lines.push('');

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    lines.push(`---`);
    lines.push(`## Document ${i + 1}: ${r.title}`);
    lines.push(`Type: ${r.sourceType} | Date: ${r.date || 'N/A'}`);
    if (r.summary) {
      lines.push(`Résumé: ${r.summary}`);
    }
    lines.push('');

    for (const chunk of r.chunks) {
      if (chunk.section) {
        lines.push(`### ${chunk.section}`);
      }
      lines.push(chunk.content);
      lines.push('');
    }
  }

  return lines.join('\n');
}

/**
 * Valide et normalise la réponse de l'agent.
 */
function validateAgentResponse(response: AgentChatResponse): AgentChatResponse {
  return {
    content: typeof response.content === 'string' ? response.content : '',
    cards: Array.isArray(response.cards)
      ? response.cards.map((card) => ({
          title: card.title || '',
          color: card.color || 'var(--accent-glow)',
          borderColor: card.borderColor,
          items: Array.isArray(card.items) ? card.items.map(String) : [],
        }))
      : undefined,
    suggestions: Array.isArray(response.suggestions)
      ? response.suggestions.map(String).slice(0, 4)
      : undefined,
  };
}
