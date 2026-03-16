'use client';

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface ShellState {
  sidebarOpen: boolean;
  agentPanelOpen: boolean;
  toggleSidebar: () => void;
  toggleAgentPanel: () => void;
  closeAgentPanel: () => void;
  openAgentPanel: () => void;
}

const ShellContext = createContext<ShellState | undefined>(undefined);

export function ShellProvider({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [agentPanelOpen, setAgentPanelOpen] = useState(false);

  const toggleSidebar = useCallback(() => setSidebarOpen((prev) => !prev), []);
  const toggleAgentPanel = useCallback(() => setAgentPanelOpen((prev) => !prev), []);
  const closeAgentPanel = useCallback(() => setAgentPanelOpen(false), []);
  const openAgentPanel = useCallback(() => setAgentPanelOpen(true), []);

  return (
    <ShellContext.Provider
      value={{
        sidebarOpen,
        agentPanelOpen,
        toggleSidebar,
        toggleAgentPanel,
        closeAgentPanel,
        openAgentPanel,
      }}
    >
      {children}
    </ShellContext.Provider>
  );
}

export function useShell() {
  const context = useContext(ShellContext);
  if (!context) {
    throw new Error('useShell must be used within a ShellProvider');
  }
  return context;
}
