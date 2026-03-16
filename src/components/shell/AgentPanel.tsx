'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useShell } from '@/lib/context/ShellContext';
import { useAgent } from '@/lib/context/AgentContext';
import { useAuth } from '@/lib/context/AuthContext';
import { useKeyboardShortcut } from '@/lib/hooks/useKeyboardShortcut';
import { AGENT_CONTEXTS } from '@/lib/constants/agent-contexts';
import { CloseIcon, SendIcon, SparkleIcon } from '@/icons';
import styles from './AgentPanel.module.css';

export function AgentPanel() {
  const { agentPanelOpen, closeAgentPanel, toggleAgentPanel } = useShell();
  const {
    messages,
    isLoading,
    activeContext,
    sendMessage,
    setActiveContext,
    setActiveReportId,
  } = useAgent();
  const { user } = useAuth();
  const pathname = usePathname();
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut: Cmd+J to toggle agent
  useKeyboardShortcut([
    { key: 'j', modifier: 'meta', callback: toggleAgentPanel },
  ]);

  // Auto-detect REPORT context from /cr/[id] URL
  useEffect(() => {
    const match = pathname.match(/^\/cr\/(.+)$/);
    if (match) {
      setActiveReportId(match[1]);
    }
  }, [pathname, setActiveReportId]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim() || isLoading) return;
    sendMessage(inputValue.trim());
    setInputValue('');
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (isLoading) return;
    sendMessage(suggestion);
  };

  return (
    <div className={cn(styles.panel, agentPanelOpen && styles.open)}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.avatar}>
          <SparkleIcon size={16} />
        </div>
        <div className={styles.headerInfo}>
          <div className={styles.name}>Julia Agent</div>
          <div className={styles.contextBadge}>
            ● Contexte: {AGENT_CONTEXTS.find((c) => c.type === activeContext)?.label}
          </div>
        </div>
        <button className={styles.close} onClick={closeAgentPanel}>
          <CloseIcon size={16} />
        </button>
      </div>

      {/* Context tabs */}
      <div className={styles.contextTabs}>
        {AGENT_CONTEXTS.map((ctx) => (
          <button
            key={ctx.type}
            className={cn(
              styles.contextTab,
              activeContext === ctx.type && styles.contextTabActive
            )}
            onClick={() => setActiveContext(ctx.type)}
          >
            {ctx.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className={styles.messages}>
        {messages.map((msg) => (
          <div key={msg.id}>
            <div
              className={cn(
                styles.msg,
                msg.role === 'assistant' ? styles.msgAssistant : styles.msgUser
              )}
            >
              <div className={styles.msgAvatar}>
                {msg.role === 'assistant' ? (
                  <SparkleIcon size={12} />
                ) : (
                  user?.initials || '?'
                )}
              </div>
              <div className={styles.msgContent}>
                <div className={styles.msgBubble}>{msg.content}</div>
                {/* Cards */}
                {msg.cards && msg.cards.length > 0 && (
                  <div className={styles.cards}>
                    {msg.cards.map((card, ci) => (
                      <div
                        key={ci}
                        className={styles.card}
                        style={{
                          background: card.color,
                          borderLeftWidth: card.borderColor ? 3 : 1,
                          borderLeftColor: card.borderColor || 'var(--border)',
                        }}
                      >
                        <div className={styles.cardTitle}>{card.title}</div>
                        <ul className={styles.cardList}>
                          {card.items.map((item, ii) => (
                            <li key={ii}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {/* Suggestions */}
            {msg.suggestions && msg.suggestions.length > 0 && (
              <div className={styles.suggestions}>
                {msg.suggestions.map((s, i) => (
                  <button
                    key={i}
                    className={styles.suggestion}
                    onClick={() => handleSuggestionClick(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className={cn(styles.msg, styles.msgAssistant)}>
            <div className={styles.msgAvatar}>
              <SparkleIcon size={12} />
            </div>
            <div className={styles.msgBubble}>
              <div className={styles.typing}>
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className={styles.inputArea}>
        <div className={styles.inputWrap}>
          <input
            className={styles.input}
            type="text"
            placeholder="Demander à Julia..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={isLoading}
          />
          <button
            className={styles.sendBtn}
            onClick={handleSend}
            disabled={isLoading || !inputValue.trim()}
          >
            <SendIcon size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
