'use client';

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import { sendAgentMessage } from '@/lib/services/agentService';
import type { AgentContextType, AgentChatMessage } from '@/lib/types';

interface AgentState {
  messages: AgentChatMessage[];
  isLoading: boolean;
  activeContext: AgentContextType;
  activeReportId: string | null;
  sendMessage: (text: string) => Promise<void>;
  setActiveContext: (ctx: AgentContextType) => void;
  setActiveReportId: (id: string | null) => void;
  clearMessages: () => void;
}

const AgentContext = createContext<AgentState | undefined>(undefined);

const WELCOME_MESSAGE: AgentChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Bonjour ! Je suis Julia, votre assistant IA. Posez-moi une question sur votre compte rendu et je vous aiderai à explorer les décisions, tâches, KPIs et bien plus.',
};

let messageCounter = 0;
function nextId() {
  messageCounter += 1;
  return `msg-${Date.now()}-${messageCounter}`;
}

export function AgentProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<AgentChatMessage[]>([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeContext, setActiveContextState] = useState<AgentContextType>('GLOBAL');
  const [activeReportId, setActiveReportIdState] = useState<string | null>(null);

  // Use refs to always have fresh values in async callbacks
  const activeContextRef = useRef(activeContext);
  const activeReportIdRef = useRef(activeReportId);
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const setActiveContext = useCallback((ctx: AgentContextType) => {
    setActiveContextState(ctx);
    activeContextRef.current = ctx;
  }, []);

  const setActiveReportId = useCallback((id: string | null) => {
    setActiveReportIdState(id);
    activeReportIdRef.current = id;

    // Auto-switch to REPORT context when a reportId is set
    if (id) {
      setActiveContext('REPORT');
    }
  }, [setActiveContext]);

  const clearMessages = useCallback(() => {
    setMessages([WELCOME_MESSAGE]);
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;

    // Add user message
    const userMsg: AgentChatMessage = {
      id: nextId(),
      role: 'user',
      content: text.trim(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Build history from recent messages (last 10)
      const currentMessages = messagesRef.current;
      const history = currentMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      // Call agent service
      const response = await sendAgentMessage(
        text.trim(),
        {
          type: activeContextRef.current,
          reportId: activeReportIdRef.current ?? undefined,
        },
        history,
      );

      // Add assistant response
      const assistantMsg: AgentChatMessage = {
        id: nextId(),
        role: 'assistant',
        content: response.content,
        cards: response.cards,
        suggestions: response.suggestions,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Agent send error:', err);
      const errorMsg: AgentChatMessage = {
        id: nextId(),
        role: 'assistant',
        content: 'Désolé, une erreur est survenue. Veuillez réessayer.',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  return (
    <AgentContext.Provider
      value={{
        messages,
        isLoading,
        activeContext,
        activeReportId,
        sendMessage,
        setActiveContext,
        setActiveReportId,
        clearMessages,
      }}
    >
      {children}
    </AgentContext.Provider>
  );
}

export function useAgent() {
  const context = useContext(AgentContext);
  if (!context) {
    throw new Error('useAgent must be used within an AgentProvider');
  }
  return context;
}
