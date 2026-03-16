'use client';

import { cn } from '@/lib/utils';
import { ShellProvider, useShell } from '@/lib/context/ShellContext';
import { AuthProvider } from '@/lib/context/AuthContext';
import { AgentProvider } from '@/lib/context/AgentContext';
import { Sidebar } from '@/components/shell/Sidebar';
import { AgentPanel } from '@/components/shell/AgentPanel';
import styles from './layout.module.css';

function ShellContent({ children }: { children: React.ReactNode }) {
  const { agentPanelOpen, sidebarOpen } = useShell();

  return (
    <>
      <Sidebar />
      <main
        className={cn(
          styles.main,
          agentPanelOpen && styles.agentOpen,
          !sidebarOpen && styles.sidebarClosed
        )}
      >
        {children}
      </main>
      <AgentPanel />
    </>
  );
}

export default function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <ShellProvider>
        <AgentProvider>
          <ShellContent>{children}</ShellContent>
        </AgentProvider>
      </ShellProvider>
    </AuthProvider>
  );
}
