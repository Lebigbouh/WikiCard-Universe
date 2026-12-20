import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Archive,
  FolderPlus,
  Swords,
  Search,
  X,
  RotateCcw,
  Coins,
} from 'lucide-react';
import cardsData from './data/cards.json';
import { AnomalyCard, ContainmentClass } from './types/card';
import {
  useCollection,
  DUPLICATE_SELL_VALUES,
} from './hooks/useCollection';
import { Card } from './components/Card';
import { DossierOpener } from './components/DossierOpener';
import { DuelArena } from './components/DuelArena';
import { Footer } from './components/Footer';
import { SplashScreen } from './components/SplashScreen';
import { sfx } from './utils/sound';

const ALL_CARDS = cardsData as AnomalyCard[];
const FILTERS: ('ALL' | ContainmentClass)[] = [
  'ALL',
  'SAFE',
  'EUCLID',
  'KETER',
  'THAUMIEL',
];

export function App() {
  const {
    state,
    unlockedCount,
    canOpenPack,
    consumePack,
    addCards,
    decryptNote,
    sellDuplicate,
    addCredits,
    importCollection,
    resetCollection,
  } = useCollection();

  const [showSplash, setShowSplash] = useState(true);
  const [tab, setTab] = useState<'ARCHIVE' | 'DUEL' | 'OPEN'>('ARCHIVE');
  const [filterClass, setFilterClass] = useState<'ALL' | ContainmentClass>('ALL');
  const [query, setQuery] = useState('');
  const [selectedCard, setSelectedCard] = useState<AnomalyCard | null>(null);
  const [modalFlipped, setModalFlipped] = useState(false);

  const filteredCards = useMemo(() => {
    return ALL_CARDS.filter((card) => {
      const matchClass = filterClass === 'ALL' || card.class === filterClass;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        card.name.toLowerCase().includes(q) ||
        card.code.toLowerCase().includes(q) ||
        card.id.toLowerCase().includes(q);
      return matchClass && matchQuery;
    });
  }, [filterClass, query]);

  const openModal = (card: AnomalyCard) => {
    if (!state.unlocked[card.id]) return;
    setModalFlipped(false);
    setSelectedCard(card);
  };

  const selectedCount = selectedCard
    ? state.unlocked[selectedCard.id] || 0
    : 0;

  return (
    <div className="min-h-screen bg-[#0F1012] text-[#EAE6DF] selection:bg-[#A62626] selection:text-white">
      {/* Écran d'accueil */}
      <AnimatePresence>
        {showSplash && (
          <SplashScreen
            unlockedCount={unlockedCount}
            totalCount={ALL_CARDS.length}
            dailyPacksLeft={state.dailyPacksLeft}
            onEnter={(targetTab) => {
              setTab(targetTab);
              setShowSplash(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-[#0F1012]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1
              onClick={() => setShowSplash(true)}
              title="Retour à l'écran d'accueil"
              className="cursor-pointer text-xl font-black uppercase tracking-tight text-[#EAE6DF] transition hover:opacity-80"
            >
              ARCHIVE <span className="text-[#A62626]">//</span> OMEGA
            </h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-3 font-mono text-[10px] tracking-[0.15em] text-zinc-500">
              <span>
                DOSSIERS : {unlockedCount} / {ALL_CARDS.length}
              </span>
              <span className="text-zinc-700">|</span>
              <span className="flex items-center gap-1 text-[#D97706]">
                <Coins className="h-3 w-3" />
                {state.credits} CR
              </span>
              <span className="text-zinc-700">|</span>
              <span
                className={
                  state.dailyPacksLeft > 0 ? 'text-[#4AF626]' : 'text-zinc-500'
                }
              >
                {state.dailyPacksLeft} GRATUIT(S)
              </span>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <button
              onClick={() => setTab('ARCHIVE')}
              className={`flex items-center gap-1.5 border px-3 py-2 uppercase tracking-wider transition ${
                tab === 'ARCHIVE'
                  ? 'border-[#EAE6DF] bg-[#EAE6DF] font-bold text-[#0F1012]'
                  : 'border-zinc-800 text-zinc-400 hover:border-zinc-600'
              }`}
            >
              <Archive className="h-3.5 w-3.5" />
              Archives
            </button>
            <button
              onClick={() => setTab('DUEL')}
              className={`flex items-center gap-1.5 border px-3 py-2 uppercase tracking-wider transition ${
                tab === 'DUEL'
                  ? 'border-[#D97706] bg-[#D97706] font-bold text-[#0F1012]'
                  : 'border-[#D97706]/50 text-[#EAE6DF] hover:bg-[#D97706]/20'
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              Duel
            </button>
            <button
              onClick={() => setTab('OPEN')}
              className={`flex items-center gap-1.5 border px-3 py-2 uppercase tracking-wider transition ${
                tab === 'OPEN'
                  ? 'border-[#A62626] bg-[#A62626] font-bold text-white'
                  : 'border-[#A62626]/50 text-[#EAE6DF] hover:bg-[#A62626]/20'
              }`}
            >
              <FolderPlus className="h-3.5 w-3.5" />
              Ouvrir
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8">
        {tab === 'ARCHIVE' && (
          <>
            {/* Barre de filtres et recherche */}
            <div className="mb-8 flex flex-col justify-between gap-4 border-b border-zinc-800 pb-6 md:flex-row md:items-center">
              <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                {FILTERS.map((cls) => (
                  <button
                    key={cls}
                    onClick={() => setFilterClass(cls)}
                    className={`border px-3 py-1.5 uppercase tracking-widest transition ${
                      filterClass === cls
                        ? 'border-[#4AF626] bg-[#4AF626]/10 font-bold text-[#4AF626]'
                        : 'border-zinc-800 text-zinc-400 hover:border-zinc-600'
                    }`}
                  >
                    {cls === 'ALL' ? 'TOUS' : cls}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <div className="relative flex-1 md:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Rechercher code ou nom..."
                    className="w-full border border-zinc-800 bg-[#141518] py-1.5 pl-9 pr-3 font-mono text-xs text-[#EAE6DF] outline-none placeholder:text-zinc-600 focus:border-zinc-500"
                  />
                </div>
                <button
                  onClick={resetCollection}
                  title="Réinitialiser la collection"
                  className="border border-zinc-800 p-2 text-zinc-500 transition hover:border-[#A62626] hover:text-[#A62626]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Grille des cartes */}
            <div className="grid grid-cols-1 place-items-center gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredCards.map((card) => {
                const count = state.unlocked[card.id] || 0;
                return (
                  <Card
                    key={card.id}
                    card={card}
                    isUnlocked={count > 0}
                    count={count}
                    onClick={() => openModal(card)}
                  />
                );
              })}
            </div>
          </>
        )}

        {tab === 'DUEL' && (
          <DuelArena
            allCards={ALL_CARDS}
            unlockedMap={state.unlocked}
            onDuelFinished={addCredits}
          />
        )}

        {tab === 'OPEN' && (
          <DossierOpener
            allCards={ALL_CARDS}
            unlockedMap={state.unlocked}
            dailyPacksLeft={state.dailyPacksLeft}
            credits={state.credits}
            canOpenPack={canOpenPack}
            onConsumePack={consumePack}
            onCardsDrawn={addCards}
          />
        )}
      </main>

      <Footer state={state} onImport={importCollection} />

      {/* Modale de carte plein écran (Flip 3D + Décryptage + Revente doublon) */}
      <AnimatePresence>
        {selectedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCard(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <div
              className="relative flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedCard(null)}
                className="mb-4 flex items-center gap-1 self-end font-mono text-xs uppercase tracking-widest text-zinc-400 transition hover:text-white"
              >
                Fermer <X className="h-4 w-4" />
              </button>

              <Card
                card={selectedCard}
                isUnlocked={true}
                count={selectedCount}
                isFlipped={modalFlipped}
                isDecrypted={state.decryptedNotes.includes(selectedCard.id)}
                onFlip={() => setModalFlipped((f) => !f)}
                onDecrypt={() => decryptNote(selectedCard.id)}
                interactive={false}
              />

              <p className="mt-4 font-mono text-[10px] tracking-widest text-zinc-500">
                Cliquez sur la carte pour la retourner
              </p>

              {/* Bouton de revente si le joueur possède au moins 1 doublon */}
              {selectedCount > 1 && (
                <button
                  onClick={() => {
                    sfx.decrypt();
                    sellDuplicate(selectedCard.id, selectedCard.class);
                  }}
                  className="mt-3 flex items-center gap-1.5 border border-[#D97706]/70 bg-[#D97706]/10 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#D97706] transition hover:bg-[#D97706]/25"
                >
                  <Coins className="h-3.5 w-3.5" />
                  Revendre 1 doublon (+{DUPLICATE_SELL_VALUES[selectedCard.class]} CR)
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
