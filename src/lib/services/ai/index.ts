export { generateCrFromTranscript } from './crGenerationService';
export { generateCrFromDocument } from './documentCrGenerationService';
export { extractTextFromDocument } from './textExtractionService';
export type { TextExtractionResult } from './textExtractionService';
export type { AiCrResponse } from './types';

// Agent conversationnel
export { processAgentChat } from './agentChatService';
export { buildReportContext, serializeContextForPrompt } from './agentContextBuilder';
export type { AgentChatRequest, AgentChatResponse, AgentReportContext } from './agentTypes';
