import type { AiCrResponse } from './types';

/**
 * Parse une réponse JSON de Claude, en gérant les code blocks Markdown.
 */
export function parseClaudeJsonResponse(textContent: string): AiCrResponse {
  let jsonStr = textContent.trim();

  // Handle markdown code blocks
  if (jsonStr.startsWith('```json')) {
    jsonStr = jsonStr.slice(7);
  } else if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.slice(3);
  }
  if (jsonStr.endsWith('```')) {
    jsonStr = jsonStr.slice(0, -3);
  }
  jsonStr = jsonStr.trim();

  const parsed = JSON.parse(jsonStr) as AiCrResponse;

  validateAiResponse(parsed);

  return parsed;
}

/**
 * Valide la structure de la réponse IA.
 */
export function validateAiResponse(response: AiCrResponse): void {
  if (!response.title || typeof response.title !== 'string') {
    throw new Error('AiCrResponse: title manquant');
  }
  if (!response.summary || typeof response.summary !== 'string') {
    throw new Error('AiCrResponse: summary manquant');
  }
  if (!Array.isArray(response.sections)) {
    throw new Error('AiCrResponse: sections doit être un tableau');
  }
  if (!Array.isArray(response.decisions)) {
    throw new Error('AiCrResponse: decisions doit être un tableau');
  }
  if (!Array.isArray(response.tasks)) {
    throw new Error('AiCrResponse: tasks doit être un tableau');
  }
  if (!Array.isArray(response.quotes)) {
    throw new Error('AiCrResponse: quotes doit être un tableau');
  }
  if (!Array.isArray(response.kpis)) {
    throw new Error('AiCrResponse: kpis doit être un tableau');
  }
  if (!Array.isArray(response.timeline)) {
    throw new Error('AiCrResponse: timeline doit être un tableau');
  }
  if (!Array.isArray(response.budget)) {
    throw new Error('AiCrResponse: budget doit être un tableau');
  }
  if (!Array.isArray(response.observations)) {
    throw new Error('AiCrResponse: observations doit être un tableau');
  }
}
