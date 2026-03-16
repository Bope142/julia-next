'use client';

import { useEffect, useCallback } from 'react';

type ModifierKey = 'meta' | 'ctrl' | 'alt' | 'shift';

interface ShortcutConfig {
  key: string;
  modifier?: ModifierKey;
  callback: () => void;
  enabled?: boolean;
}

/**
 * Hook to register keyboard shortcuts.
 *
 * @example
 * useKeyboardShortcut([
 *   { key: 'j', modifier: 'meta', callback: toggleAgentPanel },
 *   { key: 'k', modifier: 'meta', callback: openSearch },
 * ]);
 */
export function useKeyboardShortcut(shortcuts: ShortcutConfig[]) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        if (shortcut.enabled === false) continue;

        const keyMatch = event.key.toLowerCase() === shortcut.key.toLowerCase();
        if (!keyMatch) continue;

        let modifierMatch = true;
        if (shortcut.modifier === 'meta') {
          modifierMatch = event.metaKey || event.ctrlKey;
        } else if (shortcut.modifier === 'ctrl') {
          modifierMatch = event.ctrlKey;
        } else if (shortcut.modifier === 'alt') {
          modifierMatch = event.altKey;
        } else if (shortcut.modifier === 'shift') {
          modifierMatch = event.shiftKey;
        }

        if (modifierMatch) {
          event.preventDefault();
          event.stopPropagation();
          shortcut.callback();
          return;
        }
      }
    },
    [shortcuts]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
