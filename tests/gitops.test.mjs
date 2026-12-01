import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'yaml';
import { lireCommande, lireFormulaire, construireRunbook } from '../.github/scripts/gitops.mjs';
import { analyser } from '../scripts/lib/checks.mjs';

describe('lecture des commandes', () => {
  test('reconnaît une commande et son argument', () => {
    assert.deepEqual(lireCommande('/changes Merci de préciser la version'), { nom: 'changes', argument: 'Merci de préciser la version' });
    assert.deepEqual(lireCommande('/retest'), { nom: 'retest', argument: '' });
  });
  test('ignore les commandes inconnues ou noyées dans le texte', () => {
    assert.equal(lireCommande('/merge'), null);
    assert.equal(lireCommande('Super travail ! /approve'), null);
    assert.equal(lireCommande(''), null);
  });
  test('ne lit que la première ligne', () => {
    assert.deepEqual(lireCommande('/approve\n/spam'), { nom: 'approve', argument: '' });
  });
});

describe('conversion issue → runbook', () => {
  const corps = `### Titre\n\nRedis refuse les écritures\n\n### Symptôme\n\nOOM command not allowed when used memory > maxmemory\n\n### Résumé\n\nIdentifier les clés volumineuses et ajuster la politique d'éviction.\n\n### Technologies\n\nRedis, Linux, pas valide!\n\n### Niveau de risque des commandes\n\nmoyen\n\n### Durée estimée (minutes)\n\n15\n\n### Prénom et initiale du nom\n\nCamille D.\n\n### Diagnostic\n\n1. Vérifier la mémoire :\n   \`\`\`bash\n   redis-cli INFO memory\n   \`\`\`\n\n### Remédiation\n\nAjuster maxmemory-policy selon l'usage du cache.\n\n### Retour arrière\n\nRemettre la politique précédente avec CONFIG SET.\n\n### Prévention\n\n_No response_`;

  test('lit les champs du formulaire', () => {
    const c = lireFormulaire(corps);
    assert.equal(c['Titre'], 'Redis refuse les écritures');
    assert.equal(c['Prévention'], '');
  });
  test('produit un fichier conforme au schéma', () => {
    const md = construireRunbook(lireFormulaire(corps), 'camille-d', '2026-12-01');
    const r = analyser('contributions/runbooks/redis-refuse-les-ecritures.md', md);
    assert.deepEqual(r.constats.filter((c) => c.niveau === 'erreur'), []);
    assert.deepEqual(parse(md.split('---')[1]).technos, ['redis', 'linux']);
  });
  test("neutralise une tentative d'injection YAML dans un champ", () => {
    const piege = lireFormulaire('### Titre\n\nTitre"\nrisque: faible\nx: "y');
    const md = construireRunbook(piege, 'x', '2026-12-01');
    const enTete = parse(md.split('\n---\n')[0].replace(/^---\n/, ''));
    assert.equal(enTete.risque, 'moyen');
    assert.match(enTete.titre, /risque: faible/);
  });
});
