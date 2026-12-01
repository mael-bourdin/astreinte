#!/usr/bin/env node
// Pré-traitements des contributions.
//
//   pnpm validate                      valide toutes les contributions
//   pnpm validate fichier.md …         valide les fichiers donnés
//   node scripts/validate.mjs --racine <dossier> --base <ref> --rapport r.md --json r.json
//
// --racine : dépôt à analyser (en CI : le code de la PR, analysé par le script de main).
// --base   : ne valide que les fichiers modifiés depuis <ref> et contrôle le périmètre de la PR.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseArgs } from 'node:util';
import { analyser, lireFichier, typeDepuisChemin } from './lib/checks.mjs';
import { TYPES } from './lib/schema.mjs';
import { rapportMarkdown, rapportConsole } from './lib/rapport.mjs';

const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    racine: { type: 'string', default: process.cwd() },
    base: { type: 'string' },
    rapport: { type: 'string' },
    json: { type: 'string' },
  },
});
const racine = opts.racine;

const estContribution = (f) => typeDepuisChemin(f) && f.endsWith('.md') && !f.endsWith('/_modele.md');

function toutesLesContributions() {
  return Object.values(TYPES).flatMap(({ dossier }) => {
    const abs = join(racine, dossier);
    return existsSync(abs) ? readdirSync(abs).map((f) => `${dossier}/${f}`).filter(estContribution) : [];
  });
}

// ---- Sélection des fichiers et contrôle du périmètre
let cibles;
const perimetre = [];
if (opts.base) {
  const modifies = execFileSync('git', ['-C', racine, 'diff', '--name-only', '--diff-filter=ACMR', `${opts.base}...HEAD`], { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);
  const contenus = modifies.filter((f) => f.startsWith('contributions/'));
  const autres = modifies.filter((f) => !f.startsWith('contributions/'));
  if (contenus.length && autres.length) {
    perimetre.push({
      niveau: 'erreur',
      regle: 'perimetre',
      message: `Une pull request de contribution ne doit modifier que contributions/. Fichiers hors périmètre : ${autres.slice(0, 5).join(', ')}${autres.length > 5 ? '…' : ''}`,
    });
  }
  for (const f of contenus.filter((f) => !estContribution(f) && !f.endsWith('/_modele.md'))) {
    perimetre.push({ niveau: 'erreur', regle: 'perimetre', message: `Fichier non pris en charge : ${f} (seuls les .md de contributions/runbooks/ et contributions/postmortems/ sont acceptés).` });
  }
  cibles = contenus.filter(estContribution);
} else {
  cibles = positionals.length ? positionals.map((p) => relative(racine, join(racine, p))) : toutesLesContributions();
}

// ---- Index des contenus existants (pour les doublons)
const existants = toutesLesContributions().map((chemin) => {
  const { donnees } = lireFichier(readFileSync(join(racine, chemin), 'utf8'));
  return { chemin, titre: donnees?.titre ?? '', symptome: donnees?.symptome };
});

const resultats = cibles.map((chemin) => analyser(chemin, readFileSync(join(racine, chemin), 'utf8'), existants));
const bilan = {
  perimetre,
  resultats,
  erreurs: perimetre.length + resultats.reduce((n, r) => n + r.constats.filter((c) => c.niveau === 'erreur').length, 0),
  avertissements: resultats.reduce((n, r) => n + r.constats.filter((c) => c.niveau === 'avertissement').length, 0),
  labels: [...new Set(resultats.flatMap((r) => r.labels ?? []))],
};

console.log(rapportConsole(bilan));
if (opts.rapport) writeFileSync(opts.rapport, rapportMarkdown(bilan));
if (opts.json) writeFileSync(opts.json, JSON.stringify({ erreurs: bilan.erreurs, avertissements: bilan.avertissements, labels: bilan.labels, fichiers: cibles }, null, 2));
process.exitCode = bilan.erreurs > 0 ? 1 : 0;
