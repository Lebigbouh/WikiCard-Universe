export type ContainmentClass = 'SAFE' | 'EUCLID' | 'KETER' | 'THAUMIEL';

export interface AnomalyStats {
  /** Risque physique et létalité immédiate (1 à 10) */
  danger: number;
  /** Degré de distorsion de la réalité / effet New Weird (1 à 10) */
  anomaly: number;
  /** Difficulté et coût de maintien du confinement (1 à 10) */
  containment: number;
}

export interface AnomalyCard {
  id: string;
  code: string;
  name: string;
  class: ContainmentClass;
  tags: string[];
  stats: AnomalyStats;
  /** Phrase courte et percutante affichée sur le recto */
  summary: string;
  /** Rapport détaillé affiché au verso */
  report: string;
  /** Note classifiée révélable par décryptage au verso */
  redactedNote: string;
  /** Crédit obligatoire pour la licence CC BY-SA 3.0 ou création originale */
  attribution: string;
  /** Couleur d'accentuation optionnelle pour le visuel géométrique/brutaliste */
  accent?: string;
  /** Couleur d'accentuation optionnelle pour le visuel géométrique/brutaliste */
  accent?: string;
  /** Chemin vers l'image dans /public/images/ ou URL externe */
  image?: string;
}


export interface CollectionState {
  /** Map d'id de carte -> nombre d'exemplaires obtenus (accréditation) */
  unlocked: Record<string, number>;
  /** Liste des IDs de cartes dont la note censurée a été décryptée */
  decryptedNotes: string[];
  /** Nombre total de dossiers ouverts */
  packsOpened: number;
}
