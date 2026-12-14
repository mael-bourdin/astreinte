import { getCollection, type CollectionEntry } from 'astro:content';

export type Runbook = CollectionEntry<'runbooks'>;
export type Postmortem = CollectionEntry<'postmortems'>;

/** Élément de liste commun aux deux types, utilisé par la recherche. */
export interface Element {
  type: 'runbook' | 'postmortem';
  id: string;
  titre: string;
  accroche: string;
  resume: string;
  technos: string[];
  date: Date;
  niveau: string;
  duree: number;
  auteur: string;
}

const normaliser = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const texteRecherche = (e: Element) => normaliser([e.titre, e.accroche, e.resume, ...e.technos].join(' '));

export async function runbooks() {
  return (await getCollection('runbooks')).sort((a, b) => a.data.titre.localeCompare(b.data.titre, 'fr'));
}
export async function postmortems() {
  return (await getCollection('postmortems')).sort((a, b) => +b.data.date_incident - +a.data.date_incident);
}

export const depuisRunbook = (r: Runbook): Element => ({
  type: 'runbook',
  id: r.id,
  titre: r.data.titre,
  accroche: r.data.symptome,
  resume: r.data.resume,
  technos: r.data.technos,
  date: r.data.mise_a_jour ?? r.data.date,
  niveau: r.data.risque,
  duree: r.data.duree,
  auteur: r.data.auteur,
});
export const depuisPostmortem = (p: Postmortem): Element => ({
  type: 'postmortem',
  id: p.id,
  titre: p.data.titre,
  accroche: p.data.resume,
  resume: p.data.resume,
  technos: p.data.technos,
  date: p.data.date_incident,
  niveau: p.data.severite,
  duree: p.data.duree_impact,
  auteur: p.data.auteur,
});
