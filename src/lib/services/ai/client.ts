/**
 * Shared Anthropic client instance.
 * Forces IPv4 via undici Agent to avoid ETIMEDOUT on dual-stack networks.
 */
import Anthropic from '@anthropic-ai/sdk';
import { Agent, setGlobalDispatcher } from 'undici';
import dns from 'dns';

// Force global DNS to resolve IPv4 first
dns.setDefaultResultOrder('ipv4first');

// Also force undici (Node's fetch backend) to prefer IPv4
setGlobalDispatcher(new Agent({
  connect: {
    autoSelectFamily: false,
    lookup: (hostname, options, callback) => {
      dns.lookup(hostname, { family: 4 }, callback);
    },
  },
}));

let _client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!_client) {
    _client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }
  return _client;
}
