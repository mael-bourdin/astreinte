import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
// Même schéma que les pré-traitements de la CI : une contribution qui passe `pnpm validate` se génère.
import { runbookSchema, postmortemSchema } from '../scripts/lib/schema.mjs';

const sansModele = (dossier: string) => glob({ base: `./contributions/${dossier}`, pattern: ['*.md', '!_modele.md'] });

export const collections = {
  runbooks: defineCollection({ loader: sansModele('runbooks'), schema: runbookSchema }),
  postmortems: defineCollection({ loader: sansModele('postmortems'), schema: postmortemSchema }),
};
