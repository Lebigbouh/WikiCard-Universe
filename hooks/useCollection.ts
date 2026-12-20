import { useState, useEffect, useCallback } from 'react';
import { CollectionState } from '../types/card';

const STORAGE_KEY = 'archive_omega_collection_v1';

const DEFAULT_STATE: CollectionState = {
  unlocked: {
    'SCP-173': 1, // Une carte offerte au démarrage pour tester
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

  const resetCollection = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return {
    state,
    unlockedCount: Object.keys(state.unlocked).length,
    addCards,
    decryptNote,
    resetCollection,
  };
}
