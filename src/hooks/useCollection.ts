import { useState, useEffect, useCallback } from 'react';
import { CollectionState } from '../types/card';

const STORAGE_KEY = 'archive_omega_collection_v1';

const DEFAULT_STATE: CollectionState = {
  unlocked: {
    'SCP-173': 1,
    'NW-001': 1,
  },
  decryptedNotes: [],
  packsOpened: 0,
};

export function useCollection() {
  const [state, setState] = useState<CollectionState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CollectionState) : DEFAULT_STATE;
    } catch {
      return DEFAULT_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore si localStorage est plein ou bloqué
    }
  }, [state]);

  const addCards = useCallback((cardIds: string[]) => {
    setState((prev) => {
      const nextUnlocked = { ...prev.unlocked };
      cardIds.forEach((id) => {
        nextUnlocked[id] = (nextUnlocked[id] || 0) + 1;
      });
      return {
        ...prev,
        unlocked: nextUnlocked,
        packsOpened: prev.packsOpened + 1,
      };
    });
  }, []);

  const decryptNote = useCallback((cardId: string) => {
    setState((prev) => {
      if (prev.decryptedNotes.includes(cardId)) return prev;
      return {
        ...prev,
        decryptedNotes: [...prev.decryptedNotes, cardId],
      };
    });
  }, []);

  const importCollection = useCallback((rawData: unknown): boolean => {
    if (!rawData || typeof rawData !== 'object') return false;
    const candidate = rawData as Partial<CollectionState>;
    if (
      !candidate.unlocked ||
      typeof candidate.unlocked !== 'object' ||
      !Array.isArray(candidate.decryptedNotes)
    ) {
      return false;
    }
    setState({
      unlocked: candidate.unlocked,
      decryptedNotes: candidate.decryptedNotes.filter(
        (id): id is string => typeof id === 'string'
      ),
      packsOpened:
        typeof candidate.packsOpened === 'number' ? candidate.packsOpened : 0,
    });
    return true;
  }, []);

  const resetCollection = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return {
    state,
    unlockedCount: Object.keys(state.unlocked).length,
    addCards,
    decryptNote,
    importCollection,
    resetCollection,
  };
}
