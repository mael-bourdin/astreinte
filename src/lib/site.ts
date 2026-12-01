export const DEPOT = 'https://github.com/mael-bourdin/astreinte';

/** Préfixe un chemin interne avec la base de publication (/astreinte sur GitHub Pages). */
export const lien = (chemin = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${chemin.replace(/^\//, '')}`;

export const lienEdition = (fichier: string) => `${DEPOT}/edit/main/${fichier}`;
export const lienSignalement = (titre: string, page: string) =>
  `${DEPOT}/issues/new?template=signaler-probleme.yml&title=${encodeURIComponent(`[Signalement] ${titre}`)}&page=${encodeURIComponent(page)}`;

export const RISQUES = {
  faible: { libelle: 'Risque faible', aide: 'Commandes en lecture ou sans effet de bord.' },
  moyen: { libelle: 'Risque moyen', aide: 'Modifie la configuration ou redémarre un service.' },
  eleve: { libelle: 'Risque élevé', aide: 'Peut entraîner une perte de données ou une coupure.' },
} as const;

export const SEVERITES = {
  SEV1: 'Critique',
  SEV2: 'Majeur',
  SEV3: 'Modéré',
  SEV4: 'Mineur',
} as const;

const fmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export const dateFr = (d: Date) => fmt.format(d);

export function dureeFr(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}
