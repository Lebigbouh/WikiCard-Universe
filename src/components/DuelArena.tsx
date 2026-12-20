import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, Shield, Sparkles, Skull, Trophy, RotateCcw } from 'lucide-react';
import { AnomalyCard, StatKey } from '../types/card';
import { sfx } from '../utils/sound';

interface DuelArenaProps {
  allCards: AnomalyCard[];
  unlockedMap: Record<string, number>;
  onDuelFinished: (creditsEarned: number) => void;
}

const STAT_META: Record<
  StatKey,
  { label: string; beats: StatKey; color: string; icon: React.ReactNode }
> = {
  danger: {
    label: 'DANGER',
    beats: 'containment',
    color: 'text-[#A62626] border-[#A62626]/70 bg-[#A62626]/10',
    icon: <Skull className="h-4 w-4" />,
  },
  anomaly: {
    label: 'ANOMALIE',
    beats: 'danger',
    color: 'text-[#0891B2] border-[#0891B2]/70 bg-[#0891B2]/10',
    icon: <Sparkles className="h-4 w-4" />,
  },
  containment: {
    label: 'CONFINEMENT',
    beats: 'anomaly',
    color: 'text-[#4AF626] border-[#4AF626]/70 bg-[#4AF626]/10',
    icon: <Shield className="h-4 w-4" />,
  },
};

const STAT_KEYS: StatKey[] = ['danger', 'anomaly', 'containment'];
const WIN_SCORE = 3;

interface RoundResult {
  playerCard: AnomalyCard;
  enemyCard: AnomalyCard;
  playerStat: StatKey;
  enemyStat: StatKey;
  playerTotal: number;
  enemyTotal: number;
  advantage: 'PLAYER' | 'ENEMY' | 'NONE';
  winner: 'PLAYER' | 'ENEMY' | 'DRAW';
}

export const DuelArena: React.FC<DuelArenaProps> = ({
  allCards,
  unlockedMap,
  onDuelFinished,
}) => {
  const playerDeck = useMemo(
    () => allCards.filter((c) => (unlockedMap[c.id] || 0) > 0),
    [allCards, unlockedMap]
  );

  const [selectedCardId, setSelectedCardId] = useState<string>(
    playerDeck[0]?.id || ''
  );
  const [playerScore, setPlayerScore] = useState(0);
  const [enemyScore, setEnemyScore] = useState(0);
  const [lastRound, setLastRound] = useState<RoundResult | null>(null);
  const [matchOver, setMatchOver] = useState<'VICTORY' | 'DEFEAT' | null>(null);
  const [rewardPaid, setRewardPaid] = useState(false);

  const selectedCard =
    playerDeck.find((c) => c.id === selectedCardId) || playerDeck[0];

  const handlePlayRound = (playerStat: StatKey) => {
    if (!selectedCard || matchOver) return;

    sfx.flip();

    const enemyCard = allCards[Math.floor(Math.random() * allCards.length)];
    const enemyStat = STAT_KEYS[Math.floor(Math.random() * STAT_KEYS.length)];

    let advantage: 'PLAYER' | 'ENEMY' | 'NONE' = 'NONE';
    if (STAT_META[playerStat].beats === enemyStat) advantage = 'PLAYER';
    else if (STAT_META[enemyStat].beats === playerStat) advantage = 'ENEMY';

    const playerBonus = advantage === 'PLAYER' ? 3 : 0;
    const enemyBonus = advantage === 'ENEMY' ? 3 : 0;

    const playerTotal = selectedCard.stats[playerStat] + playerBonus;
    const enemyTotal = enemyCard.stats[enemyStat] + enemyBonus;

    let winner: 'PLAYER' | 'ENEMY' | 'DRAW' = 'DRAW';
    if (playerTotal > enemyTotal) winner = 'PLAYER';
    else if (enemyTotal > playerTotal) winner = 'ENEMY';

    const nextPlayerScore =
      winner === 'PLAYER' ? playerScore + 1 : playerScore;
    const nextEnemyScore = winner === 'ENEMY' ? enemyScore + 1 : enemyScore;

    setLastRound({
      playerCard: selectedCard,
      enemyCard,
      playerStat,
      enemyStat,
      playerTotal,
      enemyTotal,
      advantage,
      winner,
    });
    setPlayerScore(nextPlayerScore);
    setEnemyScore(nextEnemyScore);

    if (nextPlayerScore >= WIN_SCORE) {
      sfx.decrypt();
      setMatchOver('VICTORY');
      if (!rewardPaid) {
        setRewardPaid(true);
        onDuelFinished(40);
      }
    } else if (nextEnemyScore >= WIN_SCORE) {
      sfx.openPack();
      setMatchOver('DEFEAT');
      if (!rewardPaid) {
        setRewardPaid(true);
        onDuelFinished(15);
      }
    }
  };

  const resetMatch = () => {
    setPlayerScore(0);
    setEnemyScore(0);
    setLastRound(null);
    setMatchOver(null);
    setRewardPaid(false);
  };

  if (playerDeck.length === 0) {
    return (
      <div className="py-16 text-center font-mono text-zinc-400">
        Débloquez au moins une anomalie pour accéder à l&apos;arène.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl py-6 font-mono">
      {/* En-tête & Score */}
      <div className="mb-6 flex flex-col items-center justify-between gap-4 border-b border-zinc-800 pb-6 md:flex-row">
        <div>
          <p className="text-[10px] tracking-[0.25em] text-[#A62626]">
            // SIMULATION DE CONFINEMENT
          </p>
          <h2 className="mt-1 flex items-center gap-2 text-2xl font-black uppercase tracking-tight text-[#EAE6DF]">
            <Swords className="h-6 w-6 text-[#A62626]" />
            Duel d&apos;Anomalies
          </h2>
          <p className="mt-1 text-[11px] text-zinc-400">
            Danger &gt; Confinement &gt; Anomalie &gt; Danger (+3 de bonus tactique)
          </p>
        </div>

        <div className="flex items-center gap-4 border border-zinc-800 bg-[#141518] px-5 py-3">
          <div className="text-center">
            <p className="text-[10px] text-zinc-500">VOUS</p>
            <p className="text-2xl font-black text-[#4AF626]">{playerScore}</p>
          </div>
          <span className="text-zinc-600">—</span>
          <div className="text-center">
            <p className="text-[10px] text-zinc-500">TERMINAL</p>
            <p className="text-2xl font-black text-[#A62626]">{enemyScore}</p>
          </div>
        </div>
      </div>

      {/* Résultat de fin de match */}
      <AnimatePresence>
        {matchOver && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 flex flex-col items-center justify-between gap-4 border border-zinc-700 bg-[#141518] p-6 text-center md:flex-row md:text-left"
          >
            <div className="flex items-center gap-3">
              <Trophy
                className={`h-8 w-8 ${
                  matchOver === 'VICTORY' ? 'text-[#4AF626]' : 'text-zinc-500'
                }`}
              />
              <div>
                <p className="text-lg font-black uppercase tracking-wider text-[#EAE6DF]">
                  {matchOver === 'VICTORY'
                    ? 'VICTOIRE DU PROTOCOLE'
                    : 'BRÈCHE SUBIE (DÉFAITE)'}
                </p>
                <p className="text-xs text-zinc-400">
                  Récompense créditée :{' '}
                  <span className="font-bold text-[#D97706]">
                    +{matchOver === 'VICTORY' ? 40 : 15} CR
                  </span>
                </p>
              </div>
            </div>
            <button
              onClick={resetMatch}
              className="flex items-center gap-2 border border-[#EAE6DF] bg-[#EAE6DF] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#0F1012] transition hover:opacity-90"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Nouveau duel
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sélection de la carte + Approche */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="border border-zinc-800 bg-[#141518] p-5">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
            1. Choisissez votre anomalie
          </p>
          <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1">
            {playerDeck.map((card) => (
              <button
                key={card.id}
                onClick={() => setSelectedCardId(card.id)}
                className={`border p-2.5 text-left transition ${
                  selectedCard?.id === card.id
                    ? 'border-[#4AF626] bg-[#4AF626]/10 text-[#EAE6DF]'
                    : 'border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:border-zinc-600'
                }`}
              >
                <p className="text-[10px] font-bold tracking-wider">
                  {card.id}
                </p>
                <p className="truncate text-xs font-bold">{card.name}</p>
                <p className="mt-1 text-[9px] text-zinc-500">
                  D:{card.stats.danger} · A:{card.stats.anomaly} · C:
                  {card.stats.containment}
                </p>
              </button>
            ))}
          </div>

          <p className="mb-3 mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
            2. Choisissez votre approche tactique
          </p>
          <div className="grid grid-cols-3 gap-2">
            {STAT_KEYS.map((key) => {
              const meta = STAT_META[key];
              return (
                <button
                  key={key}
                  disabled={Boolean(matchOver)}
                  onClick={() => handlePlayRound(key)}
                  className={`flex flex-col items-center justify-center gap-1 border p-3 text-center transition disabled:opacity-40 ${meta.color} hover:brightness-125`}
                >
                  {meta.icon}
                  <span className="text-[10px] font-bold">{meta.label}</span>
                  <span className="text-lg font-black text-[#EAE6DF]">
                    {selectedCard?.stats[key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Colonne de droite : Triangle tactique + Journal */}
        <div className="flex flex-col gap-6">
          {/* Schéma triangulaire Pierre-Feuille-Ciseaux */}
          <div className="flex flex-col items-center border border-zinc-800 bg-[#141518] p-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
              // Triangle tactique (+3 bonus)
            </p>

            <div className="relative h-48 w-64 select-none">
              <svg
                viewBox="0 0 260 190"
                className="h-full w-full"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <marker
                    id="arrow-red"
                    markerWidth="8"
                    markerHeight="8"
                    refX="6"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M0,0 L0,6 L7,3 z" fill="#A62626" />
                  </marker>
                  <marker
                    id="arrow-green"
                    markerWidth="8"
                    markerHeight="8"
                    refX="6"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M0,0 L0,6 L7,3 z" fill="#4AF626" />
                  </marker>
                  <marker
                    id="arrow-cyan"
                    markerWidth="8"
                    markerHeight="8"
                    refX="6"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M0,0 L0,6 L7,3 z" fill="#0891B2" />
                  </marker>
                </defs>

                {/* DANGER -> CONFINEMENT */}
                <line
                  x1="150"
                  y1="45"
                  x2="195"
                  y2="132"
                  stroke="#A62626"
                  strokeWidth="2"
                  markerEnd="url(#arrow-red)"
                />
                {/* CONFINEMENT -> ANOMALIE */}
                <line
                  x1="175"
                  y1="156"
                  x2="85"
                  y2="156"
                  stroke="#4AF626"
                  strokeWidth="2"
                  markerEnd="url(#arrow-green)"
                />
                {/* ANOMALIE -> DANGER */}
                <line
                  x1="65"
                  y1="132"
                  x2="110"
                  y2="45"
                  stroke="#0891B2"
                  strokeWidth="2"
                  markerEnd="url(#arrow-cyan)"
                />
              </svg>

              {/* Sommet : DANGER */}
              <div className="absolute left-1/2 top-0 flex -translate-x-1/2 flex-col items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#A62626] bg-[#141518] text-[#A62626]">
                  <Skull className="h-5 w-5" />
                </div>
                <span className="mt-1 text-[9px] font-bold tracking-widest text-[#A62626]">
                  DANGER
                </span>
              </div>

              {/* Bas droite : CONFINEMENT */}
              <div className="absolute bottom-0 right-2 flex flex-col items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#4AF626] bg-[#141518] text-[#4AF626]">
                  <Shield className="h-5 w-5" />
                </div>
                <span className="mt-1 text-[9px] font-bold tracking-widest text-[#4AF626]">
                  CONFINEMENT
                </span>
              </div>

              {/* Bas gauche : ANOMALIE */}
              <div className="absolute bottom-0 left-2 flex flex-col items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#0891B2] bg-[#141518] text-[#0891B2]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <span className="mt-1 text-[9px] font-bold tracking-widest text-[#0891B2]">
                  ANOMALIE
                </span>
              </div>
            </div>
          </div>

          {/* Résultat de la dernière manche */}
          <div className="flex flex-1 flex-col justify-center border border-zinc-800 bg-[#141518] p-5">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
              // Journal de la dernière manche
            </p>

            {!lastRound ? (
              <p className="py-8 text-center text-xs text-zinc-600">
                Sélectionnez une carte et lancez une approche pour engager le
                Terminal.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="border border-zinc-700 bg-black/40 p-3">
                    <p className="text-[9px] text-zinc-500">VOTRE CARTE</p>
                    <p className="truncate text-xs font-bold text-[#EAE6DF]">
                      {lastRound.playerCard.name}
                    </p>
                    <p className="mt-1 text-[10px] text-zinc-400">
                      {STAT_META[lastRound.playerStat].label}
                      {lastRound.advantage === 'PLAYER' && (
                        <span className="ml-1 text-[#4AF626]">(+3)</span>
                      )}
                    </p>
                    <p className="mt-1 text-2xl font-black text-[#EAE6DF]">
                      {lastRound.playerTotal}
                    </p>
                  </div>

                  <div className="border border-zinc-700 bg-black/40 p-3 text-right">
                    <p className="text-[9px] text-zinc-500">TERMINAL</p>
                    <p className="truncate text-xs font-bold text-[#EAE6DF]">
                      {lastRound.enemyCard.name}
                    </p>
                    <p className="mt-1 text-[10px] text-zinc-400">
                      {STAT_META[lastRound.enemyStat].label}
                      {lastRound.advantage === 'ENEMY' && (
                        <span className="ml-1 text-[#A62626]">(+3)</span>
                      )}
                    </p>
                    <p className="mt-1 text-2xl font-black text-[#EAE6DF]">
                      {lastRound.enemyTotal}
                    </p>
                  </div>
                </div>

                <div
                  className={`border p-3 text-center text-xs font-bold uppercase tracking-widest ${
                    lastRound.winner === 'PLAYER'
                      ? 'border-[#4AF626]/60 bg-[#4AF626]/10 text-[#4AF626]'
                      : lastRound.winner === 'ENEMY'
                      ? 'border-[#A62626]/60 bg-[#A62626]/10 text-[#A62626]'
                      : 'border-zinc-700 bg-zinc-900 text-zinc-400'
                  }`}
                >
                  {lastRound.winner === 'PLAYER'
                    ? 'Manche remportée !'
                    : lastRound.winner === 'ENEMY'
                    ? 'Manche perdue...'
                    : 'Égalité parfaite.'}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
