'use client';

import { useState, useRef, useEffect } from 'react';
import { SendIcon, SparkleIcon, DocumentIcon, CheckIcon, AlertCircleIcon, GlobeIcon } from '@/icons';
import { cn } from '@/lib/utils';
import { useAgent } from '@/lib/context/AgentContext';
import { useAuth } from '@/lib/context/AuthContext';
import { AGENT_CONTEXTS } from '@/lib/constants/agent-contexts';
import type { AgentContextType } from '@/lib/types';
import styles from './AgentChat.module.css';

export function AgentChat() {
  const {
    messages,
    isLoading,
    activeContext,
    activeReportId,
    sendMessage,
    setActiveContext,
  } = useAgent();
  const { user } = useAuth();

  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = () => {
    if (!inputValue.trim() || isLoading) return;
    sendMessage(inputValue.trim());
    setInputValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (isLoading) return;
    sendMessage(suggestion);
  };

  // Get the latest suggestions from the last assistant message
  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant');
  const currentSuggestions = lastAssistantMsg?.suggestions || [];

  // Context label
  const contextLabel = activeContext === 'REPORT' && activeReportId
    ? `Contexte : Compte rendu — ${activeReportId}`
    : `Contexte : ${AGENT_CONTEXTS.find((c) => c.type === activeContext)?.label || 'Global'} — Toutes les données`;

  return (
    <div className={styles.layout}>
      <div className={styles.chatArea}>
        {/* Context Bar */}
        <div className={styles.contextBar}>
          {AGENT_CONTEXTS.map((ctx) => (
            <button
              key={ctx.type}
              className={cn(styles.ctxTab, activeContext === ctx.type && styles.active)}
              onClick={() => setActiveContext(ctx.type as AgentContextType)}
            >
              {ctx.label}
            </button>
          ))}
          <span className={styles.ctxLabel}>{contextLabel}</span>
        </div>

        {/* Messages */}
        <div className={styles.messages}>
          <div className={styles.messagesInner}>
            {messages.map((msg) => (
              <div key={msg.id} className={cn(styles.msg, msg.role === 'user' && styles.user)}>
                {msg.role === 'assistant' && (
                  <div
                    className={styles.msgAvatar}
                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                  >
                    <SparkleIcon size={14} />
                  </div>
                )}
                <div className={styles.msgContent}>
                  <div className={cn(styles.msgBubble, styles[msg.role])}>
                    {msg.content}
                  </div>
                  {msg.cards?.map((card, ci) => (
                    <div
                      key={ci}
                      className={styles.msgCard}
                      style={{
                        background: card.color,
                        borderLeftWidth: card.borderColor ? 3 : 1,
                        borderLeftColor: card.borderColor || 'var(--border)',
                      }}
                    >
                      <div className={styles.msgCardTitle}>{card.title}</div>
                      <ul className={styles.msgCardList}>
                        {card.items.map((item, ii) => (
                          <li key={ii}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                {msg.role === 'user' && (
                  <div
                    className={styles.msgAvatar}
                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                  >
                    {user?.initials || '?'}
                  </div>
                )}
              </div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <div className={styles.msg}>
                <div
                  className={styles.msgAvatar}
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                >
                  <SparkleIcon size={14} />
                </div>
                <div className={styles.msgContent}>
                  <div className={cn(styles.msgBubble, styles.assistant)}>
                    <div className={styles.typing}>
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Suggestions */}
        {currentSuggestions.length > 0 && (
          <div className={styles.suggestions}>
            {currentSuggestions.map((s, i) => (
              <button
                key={i}
                className={styles.suggestionChip}
                onClick={() => handleSuggestionClick(s)}
                disabled={isLoading}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className={styles.inputArea}>
          <div className={styles.inputContainer}>
            <textarea
              ref={textareaRef}
              className={styles.inputBox}
              placeholder="Posez une question à Julia..."
              rows={1}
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
              className={styles.inputSend}
              onClick={handleSend}
              disabled={isLoading || !inputValue.trim()}
            >
              <SendIcon size={16} />
            </button>
          </div>
          <div className={styles.inputHint}>Julia IA peut faire des erreurs. Vérifiez les informations importantes.</div>
        </div>
      </div>

      {/* Context Panel */}
      <div className={styles.contextPanel}>
        <div className={styles.cpSection}>
          <div className={styles.cpSectionTitle}>Contexte actif</div>
          <div className={styles.cpBadge}>
            {activeContext === 'REPORT' ? <CheckIcon size={14} /> : <GlobeIcon size={14} />}
            {AGENT_CONTEXTS.find((c) => c.type === activeContext)?.label || 'Global'}
          </div>
          {activeContext === 'REPORT' && activeReportId && (
            <div className={styles.cpStats}>
              <div className={styles.cpStat}>
                <span>Report ID</span>
                <span className={styles.cpStatValue}>{activeReportId.slice(0, 12)}</span>
              </div>
            </div>
          )}
        </div>

        <div className={styles.cpSection}>
          <div className={styles.cpSectionTitle}>Capacités</div>
          <div className={styles.cpTags}>
            {['Résumé', 'Décisions', 'Actions', 'KPIs', 'Citations', 'Timeline', 'Participants', 'Observations'].map((cap) => (
              <span key={cap} className={styles.cpTag}>{cap}</span>
            ))}
          </div>
        </div>

        <div className={styles.cpSection}>
          <div className={styles.cpSectionTitle}>Messages</div>
          <div className={styles.cpStats}>
            <div className={styles.cpStat}>
              <span>Total</span>
              <span className={styles.cpStatValue}>{messages.length}</span>
            </div>
            <div className={styles.cpStat}>
              <span>Vos questions</span>
              <span className={styles.cpStatValue}>{messages.filter((m) => m.role === 'user').length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
