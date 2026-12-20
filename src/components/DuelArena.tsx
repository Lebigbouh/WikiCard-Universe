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
    const nextEnemyScore =
