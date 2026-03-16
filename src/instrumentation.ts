export async function register() {
  // Force IPv4 for all outgoing connections (fixes ETIMEDOUT on IPv6-broken networks)
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('@/lib/dns-fix');
  }
}
