import { describe, it, expect } from 'vitest';
import { parseClaudeJsonResponse } from '../validation';

describe('parseClaudeJsonResponse', () => {
  const validResponse = {
    title: 'Test CR',
    type: 'strategique',
    summary: 'A test summary',
    sections: [],
    decisions: [],
    tasks: [],
    quotes: [],
    kpis: [],
    timeline: [],
    observations: [],
    budget: [],
  };

  it('parses raw JSON string', () => {
    const result = parseClaudeJsonResponse(JSON.stringify(validResponse));
    expect(result.title).toBe('Test CR');
    expect(result.summary).toBe('A test summary');
  });

  it('parses JSON wrapped in markdown code block', () => {
    const wrapped = '```json\n' + JSON.stringify(validResponse) + '\n```';
    const result = parseClaudeJsonResponse(wrapped);
    expect(result.title).toBe('Test CR');
  });

  it('parses JSON wrapped in plain code block', () => {
    const wrapped = '```\n' + JSON.stringify(validResponse) + '\n```';
    const result = parseClaudeJsonResponse(wrapped);
    expect(result.title).toBe('Test CR');
  });

  it('throws on invalid JSON', () => {
    expect(() => parseClaudeJsonResponse('not json at all')).toThrow();
  });

  it('throws on missing required fields', () => {
    const incomplete = { title: 'Test' };
    expect(() => parseClaudeJsonResponse(JSON.stringify(incomplete))).toThrow();
  });

  it('preserves all array fields', () => {
    const withData = {
      ...validResponse,
      decisions: [{ id: '1', text: 'Decision 1', priority: 'haute', status: 'pending' }],
      tasks: [{ id: '1', text: 'Task 1', assignee: 'LM', deadline: '2026-04-01', priority: 'haute', status: 'pending' }],
    };
    const result = parseClaudeJsonResponse(JSON.stringify(withData));
    expect(result.decisions).toHaveLength(1);
    expect(result.tasks).toHaveLength(1);
  });
});
