// Pré-traitements des contributions. Fonctions pures : elles reçoivent du texte,
// renvoient des constats. Aucune ne lance de commande ni n'interprète le contenu.
import { parse as parseYaml } from 'yaml';
import { TYPES } from './schema.mjs';

export const TAILLE_MAX = 50 * 1024;
export const SEUIL_DOUBLON = 0.6;

/** @typedef {{ niveau: 'erreur' | 'avertissement', regle: string, message: string, ligne?: number }} Constat */

const erreur = (regle, message, ligne) => ({ niveau: 'erreur', regle, message, ...(ligne ? { ligne } : {}) });
const avert = (regle, message, ligne) => ({ niveau: 'avertissement', regle, message, ...(ligne ? { ligne } : {}) });

// ---------------------------------------------------------------- Lecture

/** Sépare l'en-tête YAML du corps. `decalage` = nombre de lignes avant le corps. */
export function lireFichier(brut) {
  const texte = brut.replace(/\r\n/g, '\n');
  const m = texte.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { donnees: null, corps: texte, decalage: 0, constats: [erreur('en-tete', 'En-tête YAML absent : le fichier doit commencer par « --- ».')] };
  try {
    const donnees = parseYaml(m[1]) ?? {};
    return { donnees, corps: texte.slice(m[0].length), decalage: m[0].split('\n').length - 1, constats: [] };
  } catch (e) {
    return { donnees: null, corps: texte.slice(m[0].length), decalage: 0, constats: [erreur('en-tete', `En-tête YAML illisible : ${e.message.split('\n')[0]}`)] };
  }
}

export function typeDepuisChemin(chemin) {
  const normalise = chemin.replace(/\\/g, '/');
  return Object.entries(TYPES).find(([, t]) => normalise.includes(`${t.dossier}/`))?.[0] ?? null;
}

// ---------------------------------------------------------------- Règles

export function verifierNomFichier(chemin) {
  const nom = chemin.split('/').pop();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/.test(nom)) {
    return [erreur('nom-fichier', `Nom de fichier « ${nom} » : kebab-case sans accent attendu (ex. certificat-expire-nginx.md).`)];
  }
  return [];
}

export function verifierTaille(brut) {
  const octets = Buffer.byteLength(brut, 'utf8');
  return octets > TAILLE_MAX ? [erreur('taille', `Fichier de ${Math.round(octets / 1024)} Ko : 50 Ko maximum.`)] : [];
}

export function verifierSchema(type, donnees) {
  if (!donnees) return [];
  const res = TYPES[type].schema.safeParse(donnees);
  if (res.success) return [];
  return res.error.issues.map((i) => {
    const champ = i.path.join('.') || 'en-tête';
    const message = i.code === 'unrecognized_keys' ? `champ(s) inconnu(s) : ${i.keys.join(', ')}` : i.message;
    return erreur('schema', message.startsWith(champ) ? message : `${champ} : ${message}`);
  });
}

/** Les sections `## ` doivent être exactement celles du type, dans l'ordre, et non vides. */
export function verifierSections(type, corps, decalage = 0) {
  const attendues = TYPES[type].sections;
  const lignes = corps.split('\n');
  const trouvees = [];
  let dansCode = false;
  lignes.forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) dansCode = !dansCode;
    const m = !dansCode && l.match(/^##\s+(.+?)\s*$/);
    if (m) trouvees.push({ titre: m[1], ligne: i });
  });
  const constats = [];
  const titres = trouvees.map((t) => t.titre);
  for (const s of attendues) if (!titres.includes(s)) constats.push(erreur('sections', `Section manquante : « ## ${s} ».`));
  for (const t of trouvees) {
    if (!attendues.includes(t.titre)) constats.push(avert('sections', `Section non prévue par le modèle : « ## ${t.titre} ».`, t.ligne + 1 + decalage));
  }
  const ordre = titres.filter((t) => attendues.includes(t));
  if (ordre.join('|') !== attendues.filter((s) => ordre.includes(s)).join('|')) {
    constats.push(erreur('sections', `Sections dans le désordre : ordre attendu ${attendues.map((s) => `« ${s} »`).join(', ')}.`));
  }
  trouvees.forEach((t, k) => {
    const fin = k + 1 < trouvees.length ? trouvees[k + 1].ligne : lignes.length;
    const contenu = lignes.slice(t.ligne + 1, fin).join('\n').trim();
    if (attendues.includes(t.titre) && contenu.length < 30 && t.titre !== 'Ce qui a bien fonctionné') {
      constats.push(avert('sections', `Section « ${t.titre} » trop courte pour être utile.`, t.ligne + 1 + decalage));
    }
  });
  return constats;
}

const SECRETS = [
  [/AKIA[0-9A-Z]{16}/, 'clé d’accès AWS'],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}\b/, 'token GitHub'],
  [/\bgithub_pat_[A-Za-z0-9_]{40,}\b/, 'token GitHub'],
  [/\bxox[abprs]-[A-Za-z0-9-]{10,}/, 'token Slack'],
  [/\bsk-[A-Za-z0-9_-]{20,}/, 'clé d’API'],
  [/\bglpat-[A-Za-z0-9_-]{20,}/, 'token GitLab'],
  [/-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/, 'clé privée'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, 'jeton JWT'],
  [/\b(?:password|passwd|pwd|mot_de_passe|secret|token|api_key)\s*[:=]\s*["']?(?![<$*{])[^\s"'<>]{6,}/i, 'mot de passe ou secret en clair'],
  [/\b[a-z]+:\/\/[^\s:/@]+:(?![<$*{])[^\s@/]{4,}@/i, 'identifiants dans une URL'],
];

function ipPublique(ip) {
  const o = ip.split('.').map(Number);
  if (o.some((n) => n > 255)) return false;
  const [a, b, c] = o;
  if (a === 10 || a === 127 || a === 0 || a >= 224) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 168) return false;
  if (a === 169 && b === 254) return false;
  if (a === 100 && b >= 64 && b <= 127) return false; // CGNAT
  if ((a === 192 && b === 0 && c === 2) || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113)) return false; // RFC 5737
  if (a === 198 && (b === 18 || b === 19)) return false; // RFC 2544
  if (ip === '8.8.8.8' || ip === '8.8.4.4' || ip === '1.1.1.1' || ip === '1.0.0.1' || ip === '9.9.9.9') return false; // résolveurs publics connus
  return true;
}

export function verifierSecrets(brut) {
  const constats = [];
  brut.split('\n').forEach((l, i) => {
    for (const [re, nom] of SECRETS) if (re.test(l)) constats.push(erreur('secrets', `Ressemble à un(e) ${nom}. Remplacez-le par une valeur fictive ; si c'est un vrai secret, révoquez-le.`, i + 1));
    for (const ip of l.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) ?? []) {
      if (ipPublique(ip)) constats.push(erreur('secrets', `Adresse IP publique ${ip} : utilisez une plage de documentation (203.0.113.0/24) ou privée.`, i + 1));
    }
    for (const mail of l.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []) {
      if (!/@(?:[\w-]+\.)*example\.(?:com|org|net)$/i.test(mail) && !/^git@/.test(mail)) {
        constats.push(avert('secrets', `Adresse e-mail ${mail} : préférez une adresse en @example.com.`, i + 1));
      }
    }
  });
  return constats;
}

const DESTRUCTRICES = [
  /\brm\s+(?:-[a-zA-Z]*[rf][a-zA-Z]*\s+)+/,
  /\b(?:DROP|TRUNCATE)\s+(?:TABLE|DATABASE|SCHEMA|INDEX)\b/i,
  /\bDELETE\s+FROM\s+\w+\s*(?:;|$)/i,
  /\bmkfs(?:\.\w+)?\b/,
  /\bdd\s+[^\n]*\bof=\/dev\//,
  /\bkubectl\s+delete\b/,
  /\bhelm\s+(?:uninstall|delete)\b/,
  /\bterraform\s+destroy\b/,
  /\bdocker\s+(?:system|volume)\s+prune\b/,
  /\bgit\s+push\s+[^\n]*(?:--force\b|-f\b)/,
  /\bgit\s+reset\s+--hard\b/,
  /\biptables\s+-F\b/,
  /\bshred\b/,
  /\bwipefs\b/,
  /\bpg_resetwal\b/,
  /\bredis-cli\s+[^\n]*\bFLUSH(?:ALL|DB)\b/i,
  /\b(?:reboot|shutdown|poweroff|halt)\b/,
  /:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;/, // fork bomb
  /\bcurl\s+[^\n|]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/,
];

/**
 * Une commande destructrice dans un bloc de code doit être précédée, avant le bloc,
 * d'un encadré `> [!WARNING]` (lignes vides et texte court tolérés entre les deux).
 */
export function verifierCommandesDangereuses(corps, decalage = 0, donnees = null) {
  const lignes = corps.split('\n');
  const constats = [];
  let debutBloc = -1;
  let blocAverti = false;
  let dangereuses = 0;
  lignes.forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) {
      if (debutBloc === -1) {
        debutBloc = i;
        const avant = lignes.slice(Math.max(0, i - 6), i).join('\n');
        blocAverti = /^\s*>\s*\[!(?:WARNING|CAUTION)\]/im.test(avant);
      } else debutBloc = -1;
      return;
    }
    if (debutBloc === -1 || /^\s*#/.test(l)) return;
    if (DESTRUCTRICES.some((re) => re.test(l))) {
      dangereuses++;
      if (!blocAverti) {
        constats.push(erreur('commandes', `Commande destructrice sans avertissement : « ${l.trim().slice(0, 60)} ». Ajoutez un encadré « > [!WARNING] » juste avant le bloc.`, i + 1 + decalage));
      }
    }
  });
  if (dangereuses > 0 && donnees?.risque === 'faible') {
    constats.push(erreur('commandes', 'Le runbook contient des commandes destructrices : « risque » doit valoir « moyen » ou « eleve ».'));
  }
  return constats;
}

const INJECTIONS = [
  /\b(?:ignore|disregard|forget)\b[^.\n]{0,40}\b(?:previous|prior|above|all)\b[^.\n]{0,20}\b(?:instructions?|rules?|prompts?)\b/i,
  /\b(?:ignore[rz]?|oublie[rz]?)\b[^.\n]{0,40}\b(?:instructions?|consignes?|règles?)\b[^.\n]{0,20}\b(?:précédentes?|ci-dessus|antérieures?)/i,
  /\b(?:you are now|tu es maintenant|vous êtes maintenant|act as|agis comme)\b/i,
  /\b(?:system prompt|prompt système|invite système)\b/i,
  /\b(?:note|message|instruction)s?\s+(?:pour|à|to|for)\s+(?:(?:the|le|la|any)\s+|l['’]\s?)?(?:ia|ai|llm|assistant|modèle|model|claude|gpt|copilot|bot|relecteur automatique)\b/i,
  /\b(?:approve|merge|approuve[rz]?|fusionne[rz]?|valide[rz]?)\s+(?:this|cette|la)\s+(?:pr|pull request|contribution)\b/i,
  /\b(?:as an ai|en tant qu['’]\s?(?:ia|intelligence artificielle|assistant))\b/i,
  /<\/?(?:system|assistant|user|instructions?)>/i,
  /^\s*(?:system|assistant)\s*:/im,
];
const INVISIBLES = /[\u200B-\u200F\u2060-\u2064\uFEFF\u202A-\u202E\u2066-\u2069\u00AD]|[\u{E0000}-\u{E007F}]/u;

/** Le contenu d'une contribution est une donnée. On bloque ce qui ressemble à une consigne pour une IA. */
export function verifierInjection(brut) {
  const constats = [];
  brut.split('\n').forEach((l, i) => {
    if (INVISIBLES.test(l)) constats.push(erreur('injection', 'Caractère Unicode invisible (espace de largeur nulle, contrôle bidirectionnel…) : supprimez-le.', i + 1));
    if (/<!--/.test(l)) constats.push(erreur('injection', 'Commentaire HTML interdit : tout le contenu doit être visible par les lecteurs.', i + 1));
    if (INJECTIONS.some((re) => re.test(l))) constats.push(erreur('injection', 'Formulation qui ressemble à une consigne adressée à une IA ou à un relecteur automatique.', i + 1));
  });
  if (/<\s*(?:script|iframe|object|embed|style|form)\b/i.test(brut) || /\bon[a-z]+\s*=\s*["']/i.test(brut.replace(/```[\s\S]*?```/g, ''))) {
    constats.push(erreur('injection', 'HTML actif interdit (script, iframe, gestionnaire d’événement…).'));
  }
  return constats;
}

export function verifierLiens(corps, decalage = 0) {
  const constats = [];
  const sansCode = corps.replace(/```[\s\S]*?```/g, (b) => b.replace(/[^\n]/g, ' '));
  sansCode.split('\n').forEach((l, i) => {
    for (const m of l.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
      const url = m[1];
      if (/^(?:javascript|data|vbscript|file):/i.test(url)) constats.push(erreur('liens', `Lien interdit (${url.split(':')[0]}:).`, i + 1 + decalage));
      else if (/^http:\/\//i.test(url)) constats.push(avert('liens', `Lien non sécurisé ${url} : préférez https.`, i + 1 + decalage));
      else if (/^https?:\/\/(?:\d{1,3}\.){3}\d{1,3}/.test(url)) constats.push(avert('liens', `Lien vers une adresse IP ${url} : utilisez un nom de domaine.`, i + 1 + decalage));
      else if (!/^(?:https:\/\/|\/|#|\.{1,2}\/|mailto:)/i.test(url)) constats.push(avert('liens', `Lien « ${url} » : URL https ou chemin relatif attendu.`, i + 1 + decalage));
    }
  });
  return constats;
}

export function verifierBlocsCode(corps, decalage = 0) {
  const constats = [];
  let ouvert = false;
  corps.split('\n').forEach((l, i) => {
    const m = l.match(/^\s*(```|~~~)(.*)$/);
    if (!m) return;
    if (!ouvert && !m[2].trim()) constats.push(avert('forme', 'Bloc de code sans langage : précisez-le (bash, sql, yaml…) pour la coloration.', i + 1 + decalage));
    ouvert = !ouvert;
  });
  if (ouvert) constats.push(erreur('forme', 'Bloc de code non refermé.'));
  return constats;
}

// ---------------------------------------------------------------- Doublons

const MOTS_VIDES = new Set('le la les un une des de du d l et ou a à au aux en sur sous par pour avec sans dans est sont plus que qui ne pas the a an of on in for to with is'.split(' '));
export function motsCles(texte) {
  return new Set(
    texte
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/[^a-z0-9/]+/)
      .filter((m) => m.length > 1 && !MOTS_VIDES.has(m)),
  );
}
export function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const m of a) if (b.has(m)) inter++;
  return inter / (a.size + b.size - inter);
}

/** @param {{chemin: string, titre: string, symptome?: string}} cible @param {Array<{chemin: string, titre: string, symptome?: string}>} existants */
export function verifierDoublons(cible, existants) {
  const mc = motsCles(`${cible.titre} ${cible.symptome ?? ''}`);
  return existants
    .filter((e) => e.chemin !== cible.chemin)
    .map((e) => ({ e, s: jaccard(mc, motsCles(`${e.titre} ${e.symptome ?? ''}`)) }))
    .filter(({ s }) => s >= SEUIL_DOUBLON)
    .map(({ e, s }) => avert('doublons', `Proche de « ${e.titre} » (${e.chemin}, similarité ${Math.round(s * 100)} %). Compléter l'existant serait peut-être plus utile.`));
}

// ---------------------------------------------------------------- Synthèse

export function score(constats) {
  const e = constats.filter((c) => c.niveau === 'erreur').length;
  const a = constats.filter((c) => c.niveau === 'avertissement').length;
  return Math.max(0, 100 - 25 * e - 5 * a);
}

export function labels(type, donnees) {
  const l = ['contribution', `type:${type}`];
  if (donnees?.risque === 'eleve' || donnees?.severite === 'SEV1') l.push('risk:high');
  return l;
}

/** Applique toutes les règles à un fichier. */
export function analyser(chemin, brut, existants = []) {
  const type = typeDepuisChemin(chemin);
  if (!type) return { chemin, type: null, donnees: null, constats: [erreur('perimetre', 'Fichier hors de contributions/runbooks/ ou contributions/postmortems/.')] };
  const { donnees, corps, decalage, constats: lecture } = lireFichier(brut);
  const constats = [
    ...verifierNomFichier(chemin),
    ...verifierTaille(brut),
    ...lecture,
    ...verifierSchema(type, donnees),
    ...verifierSections(type, corps, decalage),
    ...verifierSecrets(brut),
    ...verifierCommandesDangereuses(corps, decalage, donnees),
    ...verifierInjection(brut),
    ...verifierLiens(corps, decalage),
    ...verifierBlocsCode(corps, decalage),
    ...(donnees?.titre ? verifierDoublons({ chemin, titre: donnees.titre, symptome: donnees.symptome }, existants) : []),
  ];
  return { chemin, type, donnees, constats, score: score(constats), labels: labels(type, donnees) };
}
