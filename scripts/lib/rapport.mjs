// Mise en forme des résultats : console (développeur) et Markdown (commentaire de PR).
export const MARQUEUR = '<!-- astreinte-rapport -->';

const echapper = (s) => String(s).replace(/[<>&|`]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '|': '\\|', '`': "'" })[c]);

export function rapportMarkdown({ perimetre, resultats, erreurs, avertissements }) {
  const l = [MARQUEUR, '## Rapport de pré-traitement', ''];
  if (!resultats.length && !perimetre.length) {
    l.push('Aucune contribution modifiée dans cette pull request : pas de vérification de contenu.');
    return l.join('\n');
  }
  l.push(
    erreurs
      ? `**${erreurs} erreur(s) bloquante(s)** et ${avertissements} avertissement(s). Corrigez les erreurs puis poussez un nouveau commit : le rapport se mettra à jour.`
      : `**Aucune erreur bloquante** · ${avertissements} avertissement(s). La contribution peut être relue par un mainteneur.`,
    '',
  );
  for (const c of perimetre) l.push(`- ❌ ${echapper(c.message)}`);
  if (perimetre.length) l.push('');
  for (const r of resultats) {
    const titre = r.donnees?.titre ? ` — ${echapper(r.donnees.titre)}` : '';
    l.push(`### \`${r.chemin}\`${titre}`, '', `Score de complétude : **${r.score}/100**`, '');
    if (!r.constats.length) {
      l.push('Tout est conforme.', '');
      continue;
    }
    l.push('| | Règle | Ligne | Détail |', '| --- | --- | --- | --- |');
    for (const c of [...r.constats].sort((a, b) => (a.niveau === b.niveau ? 0 : a.niveau === 'erreur' ? -1 : 1))) {
      l.push(`| ${c.niveau === 'erreur' ? '❌' : '⚠️'} | ${c.regle} | ${c.ligne ?? ''} | ${echapper(c.message)} |`);
    }
    l.push('');
  }
  l.push('<sub>Généré par `scripts/validate.mjs`. Lancez `pnpm validate` pour reproduire en local.</sub>');
  return l.join('\n');
}

export function rapportConsole({ perimetre, resultats, erreurs, avertissements }) {
  const l = [];
  for (const c of perimetre) l.push(`✗ [perimetre] ${c.message}`);
  for (const r of resultats) {
    l.push(`${r.constats.some((c) => c.niveau === 'erreur') ? '✗' : '✓'} ${r.chemin}  (${r.score ?? 0}/100)`);
    for (const c of r.constats) l.push(`    ${c.niveau === 'erreur' ? 'erreur ' : 'avert. '} [${c.regle}]${c.ligne ? ` l.${c.ligne}` : ''} ${c.message}`);
  }
  l.push('', `${resultats.length} fichier(s) · ${erreurs} erreur(s) · ${avertissements} avertissement(s)`);
  return l.join('\n');
}
