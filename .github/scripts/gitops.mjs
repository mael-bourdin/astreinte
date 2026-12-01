// Commandes GitOps tapées en commentaire d'issue ou de pull request.
// Exécuté par .github/workflows/gitops.yml (actions/github-script), toujours depuis main.
//
// Sécurité : le commentaire, l'issue et la PR sont écrits par n'importe qui.
// - leur texte n'est jamais passé à un shell ni évalué ;
// - les commandes de modération exigent un collaborateur du dépôt ;
// - /label n'accepte que des labels d'une liste blanche.
import { analyser } from '../../scripts/lib/checks.mjs';
import { rapportMarkdown } from '../../scripts/lib/rapport.mjs';

const MAINTENEURS = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);
const LABELS_LIBRES = new Set(['type:runbook', 'type:postmortem', 'risk:high', 'needs-review', 'docs', 'site', 'ci-cd', 'skills']);

export const COMMANDES = {
  retest: { mainteneur: false, pr: true },
  approve: { mainteneur: true, pr: true },
  changes: { mainteneur: true, pr: true },
  label: { mainteneur: true },
  unlabel: { mainteneur: true },
  risk: { mainteneur: true },
  spam: { mainteneur: true },
  convertir: { mainteneur: true, issue: true },
};

/** Extrait la commande de la première ligne d'un commentaire. */
export function lireCommande(corps) {
  const m = String(corps ?? '').trim().split('\n')[0].match(/^\/([a-z]+)(?:\s+(.{1,200}))?$/);
  if (!m || !(m[1] in COMMANDES)) return null;
  return { nom: m[1], argument: (m[2] ?? '').trim() };
}

/** Lit les réponses d'un formulaire d'issue (sections « ### Libellé »). */
export function lireFormulaire(corps) {
  const champs = {};
  const parties = String(corps ?? '').split(/^### /m).slice(1);
  for (const p of parties) {
    const [libelle, ...reste] = p.split('\n');
    const valeur = reste.join('\n').trim();
    champs[libelle.trim()] = valeur === '_No response_' ? '' : valeur;
  }
  return champs;
}

const slugifier = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
    .replace(/-$/, '');

/** Construit le fichier Markdown d'un runbook à partir des champs du formulaire. JSON.stringify produit des chaînes YAML sûres. */
export function construireRunbook(champs, github, aujourdhui) {
  const technos = (champs['Technologies'] ?? '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter((t) => /^[a-z0-9][a-z0-9.+-]*$/.test(t))
    .slice(0, 6);
  const duree = Number.parseInt(champs['Durée estimée (minutes)'], 10);
  const risque = ['faible', 'moyen', 'eleve'].includes(champs['Niveau de risque des commandes']) ? champs['Niveau de risque des commandes'] : 'moyen';
  const s = JSON.stringify;
  const section = (titre, texte) => `## ${titre}\n\n${(texte || 'À compléter.').trim()}\n`;
  return [
    '---',
    `titre: ${s(champs['Titre'] ?? '')}`,
    `symptome: ${s(champs['Symptôme'] ?? '')}`,
    `resume: ${s(champs['Résumé'] ?? '')}`,
    `technos: ${s(technos)}`,
    `risque: ${risque}`,
    `duree: ${Number.isFinite(duree) ? duree : 15}`,
    `auteur: ${s(champs['Prénom et initiale du nom'] ?? '')}`,
    `github: ${s(github)}`,
    `date: ${aujourdhui}`,
    '---',
    '',
    section('Symptôme', champs['Symptôme']),
    section('Diagnostic', champs['Diagnostic']),
    section('Remédiation', champs['Remédiation']),
    section('Retour arrière', champs['Retour arrière']),
    section('Prévention', champs['Prévention']),
  ].join('\n');
}

export default async function gitops({ github, context, core }) {
  const { comment, issue } = context.payload;
  const commande = lireCommande(comment.body);
  if (!commande) return;
  const regle = COMMANDES[commande.nom];
  const estPR = Boolean(issue.pull_request);
  const repo = context.repo;
  const numero = issue.number;
  const repondre = (body) => github.rest.issues.createComment({ ...repo, issue_number: numero, body });
  const reagir = (content) => github.rest.reactions.createForIssueComment({ ...repo, comment_id: comment.id, content });
  const ajouter = (labels) => github.rest.issues.addLabels({ ...repo, issue_number: numero, labels });
  const retirer = (...noms) => Promise.all(noms.map((name) => github.rest.issues.removeLabel({ ...repo, issue_number: numero, name }).catch(() => {})));

  if (regle.pr && !estPR) return repondre(`\`/${commande.nom}\` s'utilise sur une pull request.`);
  if (regle.issue && estPR) return repondre(`\`/${commande.nom}\` s'utilise sur une issue « Proposer un runbook ».`);
  if (regle.mainteneur && !MAINTENEURS.has(comment.author_association)) {
    await reagir('confused');
    return repondre(`@${comment.user.login} \`/${commande.nom}\` est réservée aux mainteneurs du dépôt. Un membre de l'équipe va prendre le relais.`);
  }

  switch (commande.nom) {
    case 'retest': {
      const { data: pr } = await github.rest.pulls.get({ ...repo, pull_number: numero });
      const { data } = await github.rest.actions.listWorkflowRuns({ ...repo, workflow_id: 'ci.yml', head_sha: pr.head.sha, per_page: 1 });
      if (!data.workflow_runs.length) return repondre('Aucune exécution de la CI à relancer pour le dernier commit.');
      await github.rest.actions.reRunWorkflow({ ...repo, run_id: data.workflow_runs[0].id });
      return reagir('rocket');
    }
    case 'approve': {
      if (issue.user.login === comment.user.login) return repondre('Vous ne pouvez pas approuver votre propre contribution : un autre mainteneur doit relire.');
      const labels = issue.labels.map((l) => l.name);
      if (labels.includes('changes-requested')) return repondre('Des corrections sont encore demandées (label `changes-requested`). Relancez la CI après correction.');
      await retirer('needs-review', 'changes-requested');
      await ajouter(['ready-to-merge']);
      return reagir('+1');
    }
    case 'changes': {
      await retirer('needs-review', 'ready-to-merge');
      await ajouter(['changes-requested']);
      await reagir('eyes');
      if (commande.argument) return repondre(`Modifications demandées par @${comment.user.login} :\n\n> ${commande.argument.replace(/[<>]/g, '')}`);
      return;
    }
    case 'label':
    case 'unlabel': {
      if (!LABELS_LIBRES.has(commande.argument)) {
        return repondre(`Label inconnu. Labels autorisés : ${[...LABELS_LIBRES].map((l) => `\`${l}\``).join(', ')}.`);
      }
      await (commande.nom === 'label' ? ajouter([commande.argument]) : retirer(commande.argument));
      return reagir('+1');
    }
    case 'risk': {
      if (commande.argument !== 'high') return repondre('Usage : `/risk high`.');
      await ajouter(['risk:high']);
      await reagir('+1');
      return repondre('Contribution marquée à fort impact : une **seconde relecture** par un autre mainteneur est requise avant fusion.');
    }
    case 'spam': {
      await ajouter(['spam']);
      await retirer('needs-review', 'ready-to-merge');
      await github.rest.issues.update({ ...repo, issue_number: numero, state: 'closed', state_reason: 'not_planned' });
      return reagir('+1');
    }
    case 'convertir': {
      if (!issue.labels.some((l) => l.name === 'type:runbook')) return repondre("Seules les issues « Proposer un runbook » peuvent être converties.");
      const champs = lireFormulaire(issue.body);
      const auteur = issue.user.login;
      const slug = slugifier(champs['Titre'] ?? '') || `proposition-${numero}`;
      const chemin = `contributions/runbooks/${slug}.md`;
      const contenu = construireRunbook(champs, auteur, new Date().toISOString().slice(0, 10));

      const { data: depot } = await github.rest.repos.get(repo);
      const { data: ref } = await github.rest.git.getRef({ ...repo, ref: `heads/${depot.default_branch}` });
      const branche = `proposition/${numero}-${slug}`.slice(0, 80);
      await github.rest.git.createRef({ ...repo, ref: `refs/heads/${branche}`, sha: ref.object.sha });
      await github.rest.repos.createOrUpdateFileContents({
        ...repo,
        path: chemin,
        branch: branche,
        message: `contenu(runbook): ${(champs['Titre'] ?? slug).toLowerCase().slice(0, 60)}\n\nConverti depuis l'issue #${numero} (proposition de @${auteur}).`,
        content: Buffer.from(contenu).toString('base64'),
      });
      const { data: pr } = await github.rest.pulls.create({
        ...repo,
        head: branche,
        base: depot.default_branch,
        title: `Runbook : ${champs['Titre'] ?? slug}`.slice(0, 120),
        body: `Proposition de @${auteur} convertie automatiquement depuis #${numero} par @${comment.user.login}.\n\nCloses #${numero}`,
      });

      // Une PR créée par GITHUB_TOKEN ne déclenche pas la CI : on publie le rapport ici,
      // avec le validateur de main, sur le fichier que l'on vient de générer.
      const resultat = analyser(chemin, contenu, []);
      const erreurs = resultat.constats.filter((c) => c.niveau === 'erreur').length;
      const rapport = rapportMarkdown({ perimetre: [], resultats: [resultat], erreurs, avertissements: resultat.constats.length - erreurs });
      await github.rest.issues.createComment({ ...repo, issue_number: pr.number, body: rapport });
      await github.rest.issues.addLabels({ ...repo, issue_number: pr.number, labels: [...resultat.labels, erreurs ? 'changes-requested' : 'needs-review'] });
      // workflow_dispatch est autorisé avec GITHUB_TOKEN : la CI tourne sur la branche et
      // fournit le check obligatoire « Tests, types et build » pour la fusion.
      await github.rest.actions.createWorkflowDispatch({ ...repo, workflow_id: 'ci.yml', ref: branche });
      await reagir('rocket');
      return repondre(`Pull request ouverte : #${pr.number}. Merci @${auteur} ! La suite se passe là-bas.`);
    }
  }
  core.info(`Commande /${commande.nom} traitée.`);
}
