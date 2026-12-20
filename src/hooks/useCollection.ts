import { useState, useEffect, useCallback } from 'react';
import { CollectionState, ContainmentClass } from '../types/card';

const STORAGE_KEY = 'archive_omega_collection_v1';

export const PACK_COST_CR = 100;
export const DAILY_FREE_PACKS = 3;

export const DUPLICATE_SELL_VALUES: Record<ContainmentClass, number> = {
  SAFE: 15,
  EUCLID: 35,
  KETER: 75,
  THAUMIEL: 150,
};

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_STATE: CollectionState = {
  unlocked: {
    'SCP-173': 1,
    'NW-001': 1,
  },
  decryptedNotes: [],
  packsOpened: 0,
  credits: 100, // Petit capital de départ
  dailyPacksLeft: DAILY_FREE_PACKS,
  lastDailyDate: getTodayKey(),
};

function hydrateState(raw: Partial<CollectionState> | null): CollectionState {
  const today = getTodayKey();
  const base: CollectionState = {
    unlocked:
      raw?.unlocked && typeof raw.unlocked === 'object'
        ? raw.unlocked
        : DEFAULT_STATE.unlocked,
    decryptedNotes: Array.isArray(raw?.decryptedNotes)
      ? raw.decryptedNotes.filter((id): id is string => typeof id === 'string')
      : [],
    packsOpened: typeof raw?.packsOpened === 'number' ? raw.packsOpened : 0,
    credits: typeof raw?.credits === 'number' ? raw.credits : 100,
    dailyPacksLeft:
      typeof raw?.dailyPacksLeft === 'number'
        ? raw.dailyPacksLeft
        : DAILY_FREE_PACKS,
    lastDailyDate:
      typeof raw?.lastDailyDate === 'string' ? raw.lastDailyDate : today,
  };

  // Recharge automatique des 3 dossiers gratuits à minuit
  if (base.lastDailyDate !== today) {
    base.dailyPacksLeft = DAILY_FREE_PACKS;
    base.lastDailyDate = today;
  }

  return base;
}

export function useCollection() {
  const [state, setState] = useState<CollectionState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved
        ? hydrateState(JSON.parse(saved) as Partial<CollectionState>)
        : DEFAULT_STATE;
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

  /** Dépense 1 dossier quotidien gratuit ou 100 CR */
  const consumePack = useCallback((): boolean => {
    const today = getTodayKey();
    let allowed = false;

    setState((prev) => {
      const currentDaily =
        prev.lastDailyDate !== today ? DAILY_FREE_PACKS : prev.dailyPacksLeft;

      if (currentDaily > 0) {
        allowed = true;
        return {
          ...prev,
          dailyPacksLeft: currentDaily - 1,
          lastDailyDate: today,
        };
      }

      if (prev.credits >= PACK_COST_CR) {
        allowed = true;
        return {
          ...prev,
          credits: prev.credits - PACK_COST_CR,
          lastDailyDate: today,
        };
      }

      return prev;
    });

    return allowed;
  }, []);

  /** Ajoute les cartes tirées et accorde +10 CR par nouvelle anomalie */
  const addCards = useCallback((cardIds: string[]) => {
    setState((prev) => {
      const nextUnlocked = { ...prev.unlocked };
      let discoveryBonus = 0;

      cardIds.forEach((id) => {
        if (!nextUnlocked[id]) {
          discoveryBonus += 10;
        }
        nextUnlocked[id] = (nextUnlocked[id] || 0) + 1;
      });

      return {
        ...prev,
        unlocked: nextUnlocked,
        packsOpened: prev.packsOpened + 1,
        credits: prev.credits + discoveryBonus,
      };
    });
  }, []);

  /** Décrypte la note Niveau 4 (gratuitement ou en consommant 1 doublon si disponible) */
  const decryptNote = useCallback((cardId: string, useDuplicate = false) => {
    setState((prev) => {
      if (prev.decryptedNotes.includes(cardId)) return prev;
      const nextUnlocked = { ...prev.unlocked };
      if (useDuplicate && (nextUnlocked[cardId] || 0) > 1) {
        nextUnlocked[cardId] -= 1;
      }
      return {
        ...prev,
        unlocked: nextUnlocked,
        decryptedNotes: [...prev.decryptedNotes, cardId],
      };
    });
  }, []);

  /** Revend 1 doublon contre des Crédits d'Accréditation (CR) */
  const sellDuplicate = useCallback(
    (cardId: string, cardClass: ContainmentClass): number => {
      let gained = 0;
      setState((prev) => {
        const count = prev.unlocked[cardId] || 0;
        if (count <= 1) return prev; // On garde toujours au moins 1 exemplaire
        gained = DUPLICATE_SELL_VALUES[cardClass];
        return {
          ...prev,
          unlocked: {
            ...prev.unlocked,
            [cardId]: count - 1,
          },
          credits: prev.credits + gained,
        };
      });
      return gained;
    },
    []
  );

  /** Ajoute des crédits (ex: récompense de Duel d'Anomalies) */
  const addCredits = useCallback((amount: number) => {
    setState((prev) => ({
      ...prev,
      credits: Math.max(0, prev.credits + amount),
    }));
  }, []);

  const importCollection = useCallback((rawData: unknown): boolean => {
    if (!rawData || typeof rawData !== 'object') return false;
    const candidate = rawData as Partial<CollectionState>;
    if (!candidate.unlocked || typeof candidate.unlocked !== 'object') {
      return false;
    }
    setState(hydrateState(candidate));
    return true;
  }, []);

  const resetCollection = useCallback(() => {
    setState({ ...DEFAULT_STATE, lastDailyDate: getTodayKey() });
  }, []);

  const totalDuplicates = Object.values(state.unlocked).reduce(
    (sum, qty) => sum + Math.max(0, qty - 1),
    0
  );

  return {
    state,
    unlockedCount: Object.keys(state.unlocked).length,
    totalDuplicates,
    canOpenPack: state.dailyPacksLeft > 0 || state.credits >= PACK_COST_CR,
    consumePack,
    addCards,
    decryptNote,
    sellDuplicate,
    addCredits,
    importCollection,
    resetCollection,
  };
}
