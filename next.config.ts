import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Enable instrumentation hook (src/instrumentation.ts)
  // This runs dns-fix to force IPv4 on startup
  // instrumentation.js is available by default in Next.js 15.5+
};

export default nextConfig;
