/**
 * Force Node.js to prefer IPv4 over IPv6.
 * Fixes ETIMEDOUT errors on networks where IPv6 routes to external APIs
 * (api.anthropic.com, api.resend.com, etc.) timeout.
 *
 * This must be imported early in the app lifecycle (e.g., in next.config or instrumentation).
 */
import dns from 'dns';

dns.setDefaultResultOrder('ipv4first');
