import { useEffect } from 'react';

type KeyHandler = (e: KeyboardEvent) => void;

interface ShortcutMap {
  [key: string]: KeyHandler;
}

export const useKeyboardShortcuts = (shortcuts: ShortcutMap) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      for (const [keyCombination, handler] of Object.entries(shortcuts)) {
        const keys = keyCombination.split('+').map(k => k.trim().toLowerCase());
        const isCtrl = keys.includes('ctrl');
        const key = keys.find(k => k !== 'ctrl');
        
        if (
          (isCtrl ? e.ctrlKey || e.metaKey : true) &&
          e.key.toLowerCase() === key
        ) {
          e.preventDefault();
          handler(e);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
};
