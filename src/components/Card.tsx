import React from 'react';
import { motion } from 'framer-motion';
import { Lock, ShieldAlert, Eye, RotateCw } from 'lucide-react';
import { AnomalyCard, ContainmentClass } from '../types/card';
import { sfx } from '../utils/sound';

interface CardProps {
  card: AnomalyCard;
  isUnlocked?: boolean;
  count?: number;
  isFlipped?: boolean;
  isDecrypted?: boolean;
  onFlip?: () => void;
  onDecrypt?: () => void;
  onClick?: () => void;
  interactive?: boolean;
}

const CLASS_STYLES: Record<
  ContainmentClass,
  { label: string; badge: string; border: string; bar: string }
> = {
  SAFE: {
    label: 'SÛR',
    badge: 'text-[#4AF626] border-[#4AF626]/60 bg-[#4AF626]/10',
    border: 'border-[#4AF626]/40 hover:border-[#4AF626]',
    bar: 'bg-[#4AF626]',
  },
  EUCLID: {
    label: 'EUCLIDE',
    badge: 'text-[#D97706] border-[#D97706]/60 bg-[#D97706]/10',
    border: 'border-[#D97706]/40 hover:border-[#D97706]',
    bar: 'bg-[#D97706]',
  },
  KETER: {
    label: 'KETER',
    badge: 'text-[#A62626] border-[#A62626]/80 bg-[#A62626]/15',
    border: 'border-[#A62626]/50 hover:border-[#A62626]',
    bar: 'bg-[#A62626]',
  },
  THAUMIEL: {
    label: 'THAUMIEL',
    badge: 'text-[#0891B2] border-[#0891B2]/70 bg-[#0891B2]/15',
    border: 'border-[#0891B2]/50 hover:border-[#0891B2]',
    bar: 'bg-[#0891B2]',
  },
};

export const Card: React.FC<CardProps> = ({
  card,
  isUnlocked = true,
  count = 1,
  isFlipped = false,
  isDecrypted = false,
  onFlip,
  onDecrypt,
  onClick,
  interactive = true,
}) => {
  const style = CLASS_STYLES[card.class];

  // État verrouillé (non découvert dans la collection)
  if (!isUnlocked) {
    return (
      <div className="relative h-[420px] w-full max-w-[300px] select-none rounded-sm border border-zinc-800 bg-[#141518] p-5 font-mono text-zinc-600 shadow-lg">
        <div className="flex h-full flex-col items-center justify-center border border-dashed border-zinc-800 p-4 text-center">
          <Lock className="mb-4 h-10 w-10 text-zinc-700" />
          <span className="text-xs tracking-[0.2em] text-zinc-500">
            {card.code}
          </span>
          <p className="mt-2 text-sm font-bold uppercase tracking-widest text-zinc-600">
            [ACCÈS REFUSÉ]
          </p>
          <p className="mt-3 text-[11px] leading-relaxed text-zinc-700">
            Ouvrez un Dossier Scellé pour déclassifier cette anomalie.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="group relative h-[420px] w-full max-w-[300px] cursor-pointer"
      style={{ perspective: 1200 }}
      onClick={() => {
        if (onClick) {
          onClick();
        } else if (onFlip) {
          sfx.flip();
          onFlip();
        }
      }}
    >
      <motion.div
        className="relative h-full w-full"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        whileHover={interactive && !isFlipped ? { y: -4 } : undefined}
      >
        {/* ==================== RECTO ==================== */}
        <div
          className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-sm border bg-[#EAE6DF] p-4 text-[#141518] shadow-xl transition-colors ${style.border}`}
          style={{ backfaceVisibility: 'hidden' }}
        >
          {/* En-tête archive */}
          <div className="flex items-start justify-between border-b border-black/20 pb-2 font-mono text-[10px]">
            <div>
              <p className="font-bold tracking-widest text-black/70">
                {card.code}
              </p>
              <p className="text-black/50">FONDATION // ARCHIVE</p>
            </div>
            {count > 1 && (
              <span className="rounded-sm bg-black px-1.5 py-0.5 text-[10px] font-bold text-[#EAE6DF]">
                x{count}
              </span>
            )}
          </div>

          {/* Visuel photo ou placeholder géométrique */}
          <div className="relative my-3 flex h-36 w-full items-center justify-center overflow-hidden border border-black/25 bg-[#121316]">
            {card.image ? (
              <>
                <img
                  src={card.image}
                  alt={card.name}
                  loading="lazy"
                  className="h-full w-full object-cover grayscale contrast-125 brightness-90 transition-transform duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
              </>
            ) : (
              <>
                {/* Grille de visée si aucune photo n'est définie */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                />
                <span
                  className="select-none font-mono text-4xl font-bold tracking-tighter opacity-25"
                  style={{ color: card.accent || '#EAE6DF' }}
                >
                  {card.id}
                </span>
              </>
            )}

            {/* Tampon de classe incliné */}
            <div
              className={`absolute right-2 top-2 -rotate-12 border-2 px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.2em] backdrop-blur-[1px] ${style.badge}`}
            >
              {style.label}
            </div>
          </div>

          {/* Titre & résumé */}
          <div className="flex flex-1 flex-col justify-between">
            <div>
              <h3 className="text-lg font-black uppercase leading-tight tracking-tight text-black">
                {card.name}
              </h3>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {card.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-black/20 bg-black/5 px-1.5 py-0.5 font-mono text-[9px] uppercase text-black/70"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="mt-2.5 line-clamp-3 font-mono text-[11px] leading-snug text-black/80">
                {card.summary}
              </p>
            </div>

            {/* Pied de carte */}
            <div className="mt-3 flex items-center justify-between border-t border-black/20 pt-2 font-mono text-[9px] text-black/50">
              <span className="truncate pr-2">{card.attribution}</span>
              <span className="flex shrink-0 items-
