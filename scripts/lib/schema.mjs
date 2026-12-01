// Schémas des contributions, partagés par le générateur Astro (src/content.config.ts)
// et par les pré-traitements de la CI (scripts/validate.mjs).
import { z } from 'zod';

const techno = z
  .string()
  .regex(/^[a-z0-9][a-z0-9.+-]*$/, 'technos : minuscules, chiffres, « . », « + » ou « - » uniquement');

const commun = {
  titre: z.string().trim().min(8, 'titre : 8 caractères minimum').max(90, 'titre : 90 caractères maximum'),
  resume: z.string().trim().min(20, 'resume : 20 caractères minimum').max(160, 'resume : 160 caractères maximum'),
  technos: z.array(techno).min(1, 'technos : au moins une technologie').max(6, 'technos : 6 maximum'),
  auteur: z
    .string()
    .regex(/^\p{Lu}[\p{L}'-]+(?: \p{Lu}[\p{L}'-]+)* \p{Lu}\.$/u, 'auteur : format « Prénom N. » attendu'),
  github: z.string().regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/, 'github : pseudo GitHub invalide'),
  date: z.coerce.date({ error: 'date : format AAAA-MM-JJ attendu' }),
  mise_a_jour: z.coerce.date().optional(),
};

export const runbookSchema = z.strictObject({
  ...commun,
  symptome: z.string().trim().min(8, 'symptome : 8 caractères minimum').max(160, 'symptome : 160 caractères maximum'),
  risque: z.enum(['faible', 'moyen', 'eleve'], { error: 'risque : « faible », « moyen » ou « eleve »' }),
  duree: z.number().int().min(1).max(480, 'duree : 480 minutes maximum'),
});

export const postmortemSchema = z.strictObject({
  ...commun,
  severite: z.enum(['SEV1', 'SEV2', 'SEV3', 'SEV4'], { error: 'severite : SEV1 à SEV4' }),
  date_incident: z.coerce.date({ error: 'date_incident : format AAAA-MM-JJ attendu' }),
  duree_impact: z.number().int().min(1, 'duree_impact : en minutes, au moins 1'),
});

export const TYPES = {
  runbook: {
    dossier: 'contributions/runbooks',
    schema: runbookSchema,
    sections: ['Symptôme', 'Diagnostic', 'Remédiation', 'Retour arrière', 'Prévention'],
  },
  postmortem: {
    dossier: 'contributions/postmortems',
    schema: postmortemSchema,
    sections: ['Contexte', 'Chronologie', 'Cause racine', 'Ce qui a bien fonctionné', 'Actions correctives'],
  },
};
