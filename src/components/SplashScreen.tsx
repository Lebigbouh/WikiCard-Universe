import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Archive, FolderPlus, Swords, ShieldCheck } from 'lucide-react';
import { sfx } from '../utils/sound';

interface SplashScreenProps {
  onEnter: (targetTab: 'ARCHIVE' | 'DUEL' | 'OPEN') => void;
  unlockedCount: number;
  totalCount: number;
  dailyPacksLeft: number;
}

const QUOTES: { text: string; author: string }[] = [
  {
    text: "Ce qui est incompréhensible n'est pas nécessairement hostile. Ce qui est familier n'est pas nécessairement sûr.",
    author: 'NOTE DU COMITÉ D’ÉTHIQUE // 1974',
  },
  {
    text: "Nous ne protégeons pas le monde des monstres. Nous protégeons le monde de la certitude qu'il est seul.",
    author: 'MÉMO DE DIRECTION // SITE-19',
  },
  {
    text: "Toute porte fermée suppose quelqu'un d'assez prudent pour l'avoir verrouillée… ou d'assez curieux pour vouloir l'ouvrir.",
    author: 'ARCHIVES NEW WEIRD // FRAGMENT 09',
  },
  {
    text: "La mémoire est la première ligne de confinement. Oublier une anomalie est parfois la seule façon d'y survivre.",
    author: 'DIVISION ANTIMÉMÉTIQUE',
  },
  {
    text: "Si vous lisez ce rapport, vous savez déjà trop de choses. Mais pas encore assez pour comprendre pourquoi.",
    author: 'PROTOCOLE OMEGA // ACCÈS RESTREINT',
  },
  {
    text: "La réalité n'est pas un mur solide. C'est un accord silencieux que nous renouvelons chaque matin.",
    author: 'JOURNAL DU DR. VANCE',
  },
  {
    text: "Certaines réponses coûtent plus cher que les questions qui les ont fait naître.",
    author: 'TERMINAL CENTRAL // ARCHIVE 04',
  },
  {
    text: "Ce que vous ne pouvez pas mesurer vous mesure déjà.",
    author: 'INSCRIPTION GRAVÉE // SECTEUR B-12',
  },
];

const LAST_QUOTE_KEY = 'archive_omega_last_quote_idx';

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onEnter,
  unlockedCount,
  totalCount,
  dailyPacksLeft,
}) => {
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    try {
      const lastRaw = localStorage.getItem(LAST_QUOTE_KEY);
      const lastIdx = lastRaw !== null ? parseInt(lastRaw, 10) : -1;
      let nextIdx = Math.floor(Math.random() * QUOTES.length);

      // Évite de retomber deux fois de suite sur la même phrase
      if (QUOTES.length > 1 && nextIdx === lastIdx) {
        nextIdx = (nextIdx + 1) % QUOTES.length;
      }

      setQuoteIndex(nextIdx);
      localStorage.setItem(LAST_QUOTE_KEY, String(nextIdx));
    } catch {
      setQuoteIndex(Math.floor(Math.random() * QUOTES.length));
    }
  }, []);

  const currentQuote = QUOTES[quoteIndex] || QUOTES[0];

  const handleNavigate = (tab: 'ARCHIVE' | 'DUEL' | 'OPEN') => {
    sfx.flip();
    onEnter(tab);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0F1012] p-6 font-mono text-[#EAE6DF]"
    >
      {/* Cadre subtil d'archive */}
      <div className="pointer-events-none absolute inset-4 border border-zinc-800/70 sm:inset-8" />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        {/* Badge de statut */}
        <div className="mb-6 flex items-center gap-2 border border-zinc-800 bg-[#141518] px-3 py-1 text-[10px] tracking-[0.25em] text-[#4AF626]">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>CONNEXION SÉCURISÉE // TERMINAL OMEGA</span>
        </div>

        {/* Titre */}
        <h1 className="text-4xl font-black uppercase tracking-tight sm:text-5xl">
          ARCHIVE <span className="text-[#A62626]">//</span> OMEGA
        </h1>

        <p className="mt-2 text-[11px] tracking-[0.2em] text-zinc-500">
          {unlockedCount} / {totalCount} DOSSIERS DÉCLASSIFIÉS
          {dailyPacksLeft > 0 ? ` · ${dailyPacksLeft} GRATUIT(S) DISPONIBLE(S)` : ''}
        </p>

        {/* Phrase du jour */}
        <motion.blockquote
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="my-10 border-l-2 border-[#A62626] bg-[#141518]/80 px-6 py-5 text-left"
        >
          <p className="text-sm leading-relaxed text-[#EAE6DF] sm:text-base">
            « {currentQuote.text} »
          </p>
          <footer className="mt-3 text-[10px] tracking-[0.2em] text-zinc-500">
            — {currentQuote.author}
          </footer>
        </motion.blockquote>

        {/* Boutons d'accès */}
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            onClick={() => handleNavigate('ARCHIVE')}
            className="flex items-center justify-center gap-2 border border-[#EAE6DF] bg-[#EAE6DF] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[#0F1012] transition hover:opacity-90"
          >
            <Archive className="h-4 w-4" />
            Entrer dans les Archives
          </button>

          <button
            onClick={() => handleNavigate('OPEN')}
            className="flex items-center justify-center gap-2 border border-[#A62626] bg-[#A62626]/20 px-6 py-3 text-xs font-bold uppercase tracking-widest text-[#EAE6DF] transition hover:bg-[#A62626]/40"
          >
            <FolderPlus className="h-4 w-4" />
            Ouvrir un Dossier
          </button>

          <button
            onClick={() => handleNavigate('DUEL')}
            className="flex items-center justify-center gap-2 border border-[#D97706]/70 bg-[#D97706]/10 px-6 py-3 text-xs font-bold uppercase tracking-widest text-[#D97706] transition hover:bg-[#D97706]/25"
          >
            <Swords className="h-4 w-4" />
            Duel
          </button>
        </div>
      </div>
    </motion.div>
  );
};
