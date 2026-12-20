import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FolderLock, Sparkles, RefreshCw, Coins, Lock } from 'lucide-react';
import { AnomalyCard, ContainmentClass } from '../types/card';
import { Card } from './Card';
import { sfx } from '../utils/sound';
import { PACK_COST_CR } from '../hooks/useCollection';

interface DossierOpenerProps {
  allCards: AnomalyCard[];
  unlockedMap: Record<string, number>;
  dailyPacksLeft: number;
  credits: number;
  canOpenPack: boolean;
  onConsumePack: () => boolean;
  onCardsDrawn: (cardIds: string[]) => void;
}

const RARITY_WEIGHTS: { cls: ContainmentClass; weight: number }[] = [
  { cls: 'SAFE', weight: 50 },
  { cls: 'EUCLID', weight: 30 },
  { cls: 'KETER', weight: 15 },
  { cls: 'THAUMIEL', weight: 5 },
];

function drawRandomCards(allCards: AnomalyCard[], count = 3): AnomalyCard[] {
  const result: AnomalyCard[] = [];
  for (let i = 0; i < count; i++) {
    const roll = Math.random() * 100;
    let cumulative = 0;
    let targetClass: ContainmentClass = 'SAFE';

    for (const entry of RARITY_WEIGHTS) {
      cumulative += entry.weight;
      if (roll <= cumulative) {
        targetClass = entry.cls;
        break;
      }
    }

    const pool = allCards.filter((c) => c.class === targetClass);
    const chosenPool = pool.length > 0 ? pool : allCards;
    const picked = chosenPool[Math.floor(Math.random() * chosenPool.length)];
    result.push(picked);
  }
  return result;
}

export const DossierOpener: React.FC<DossierOpenerProps> = ({
  allCards,
  unlockedMap,
  dailyPacksLeft,
  credits,
  canOpenPack,
  onConsumePack,
  onCardsDrawn,
}) => {
  const [drawnCards, setDrawnCards] = useState<AnomalyCard[]>([]);
  const [previousCounts, setPreviousCounts] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<boolean[]>([false, false, false]);
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenPack = () => {
    if (!canOpenPack || isOpening) return;
    const ok = onConsumePack();
    if (!ok) return;

    sfx.openPack();
    setIsOpening(true);
    setDrawnCards([]);
    setRevealed([false, false, false]);
    setPreviousCounts({ ...unlockedMap });

    setTimeout(() => {
      const picked = drawRandomCards(allCards, 3);
      setDrawnCards(picked);
      onCardsDrawn(picked.map((c) => c.id));
      setIsOpening(false);
    }, 650);
  };

  const revealCard = (index: number) => {
    sfx.flip();
    setRevealed((prev) => prev.map((val, i) => (i === index ? true : val)));
  };

  const allRevealed = drawnCards.length > 0 && revealed.every(Boolean);

  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center py-8 font-mono">
      <div className="mb-6 text-center">
        <p className="text-xs tracking-[0.25em] text-[#4AF626]">
          // TERMINAL DE DÉCLASSIFICATION
        </p>
        <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-[#EAE6DF]">
          Dossiers Scellés
        </h2>
        <p className="mt-2 max-w-md text-xs text-zinc-400">
          3 dossiers gratuits par jour, puis {PACK_COST_CR} CR l&apos;unité.
          Gagnez des crédits en duel ou en revendant vos doublons.
        </p>
      </div>

      {/* Bandeau de ressources */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-4 border border-zinc-800 bg-[#141518] px-5 py-3 text-xs">
        <span className="text-zinc-400">
          Gratuits aujourd&apos;hui :{' '}
          <strong className={dailyPacksLeft > 0 ? 'text-[#4AF626]' : 'text-zinc-500'}>
            {dailyPacksLeft} / 3
          </strong>
        </span>
        <span className="text-zinc-700">|</span>
        <span className="flex items-center gap-1.5 text-zinc-400">
          <Coins className="h-3.5 w-3.5 text-[#D97706]" />
          Solde : <strong className="text-[#D97706]">{credits} CR</strong>
        </span>
      </div>

      {/* Bouton / Enveloppe fermée */}
      {drawnCards.length === 0 && (
        <motion.button
          onClick={handleOpenPack}
          disabled={!canOpenPack || isOpening}
          whileHover={canOpenPack ? { scale: 1.03 } : undefined}
          whileTap={canOpenPack ? { scale: 0.97 } : undefined}
          className={`group relative flex h-64 w-80 flex-col items-center justify-center rounded-sm border-2 border-dashed p-6 text-center shadow-2xl transition ${
            canOpenPack
              ? 'border-[#A62626]/70 bg-[#141518] hover:border-[#A62626]'
              : 'cursor-not-allowed border-zinc-800 bg-[#111214] opacity-60'
          }`}
        >
          {canOpenPack ? (
            <motion.div
              animate={isOpening ? { rotate: [0, -6, 6, -6, 0], scale: 1.08 } : {}}
              transition={{ duration: 0.5 }}
            >
              <FolderLock className="mb-4 h-16 w-16 text-[#A62626]" />
            </motion.div>
          ) : (
            <Lock className="mb-4 h-16 w-16 text-zinc-600" />
          )}

          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#EAE6DF]">
            {isOpening
              ? 'DÉCHIFFREMENT...'
              : !canOpenPack
              ? 'CRÉDITS INSUFFISANTS'
              : dailyPacksLeft > 0
              ? 'BRISER LE SCEAU (GRATUIT)'
              : `BRISER LE SCEAU (${PACK_COST_CR} CR)`}
          </span>
          <span className="mt-2 text-[10px] text-zinc-500">
            {canOpenPack
              ? "CONTENU : 3 FICHES D'ANOMALIE"
              : 'Faites un Duel ou vendez un doublon'}
          </span>
        </motion.button>
      )}

      {/* Cartes tirées */}
      <AnimatePresence>
        {drawnCards.length > 0 && (
          <div className="w-full">
            <div className="grid grid-cols-1 place-items-center gap-6 md:grid-cols-3">
              {drawnCards.map((card, idx) => {
                const isRevealed = revealed[idx];
                const isNew = !previousCounts[card.id];

                return (
                  <motion.div
                    key={`${card.id}-${idx}`}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.12 }}
                    className="flex w-full max-w-[300px] flex-col items-center"
                  >
                    {!isRevealed ? (
                      <button
                        onClick={() => revealCard(idx)}
                        className="flex h-[420px] w-full flex-col items-center justify-center rounded-sm border border-[#A62626]/60 bg-[#141518] p-5 text-center transition hover:border-[#EAE6DF] hover:bg-[#1a1b1f]"
                      >
                        <Sparkles className="mb-3 h-8 w-8 text-[#D97706]" />
                        <span className="text-xs font-bold tracking-[0.2em] text-[#EAE6DF]">
                          DOSSIER #{idx + 1}
                        </span>
                        <span className="mt-2 text-[10px] text-zinc-500">
                          Cliquer pour révéler
                        </span>
                      </button>
                    ) : (
                      <div className="relative w-full">
                        <div className="mb-2 text-center">
                          {isNew ? (
                            <span className="inline-block border border-[#4AF626]/60 bg-[#4AF626]/10 px-2 py-0.5 text-[10px] font-bold tracking-widest text-[#4AF626]">
                              NOUVELLE (+10 CR)
                            </span>
                          ) : (
                            <span className="inline-block border border-zinc-600 bg-zinc-800/80 px-2 py-0.5 text-[10px] font-bold tracking-widest text-zinc-300">
                              DOUBLON (+1)
                            </span>
                          )}
                        </div>
                        <Card
                          card={card}
                          isUnlocked={true}
                          count={unlockedMap[card.id] || 1}
                          interactive={false}
                        />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {!allRevealed && (
                <button
                  onClick={() => {
                    sfx.flip();
                    setRevealed([true, true, true]);
                  }}
                  className="border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#EAE6DF] transition hover:border-zinc-400"
                >
                  Tout révéler
                </button>
              )}
              <button
                onClick={handleOpenPack}
                disabled={!canOpenPack}
                className="flex items-center gap-2 border border-[#A62626] bg-[#A62626]/20 px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-[#EAE6DF] transition hover:bg-[#A62626]/40 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {dailyPacksLeft > 0
                  ? 'Ouvrir (Gratuit)'
                  : `Ouvrir (${PACK_COST_CR} CR)`}
              </button>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
