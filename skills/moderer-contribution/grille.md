# Grille de modération

À appliquer dans l'ordre. Un critère **bloquant** non conforme suffit à demander des changements.

| # | Critère | Bloquant | Question à se poser |
| --- | --- | --- | --- |
| 1 | Sécurité des commandes | Oui | Une personne qui copie-colle sous stress peut-elle casser quelque chose sans avoir été prévenue ? Chaque commande destructrice a-t-elle un avertissement et un retour arrière ? |
| 2 | Anonymisation | Oui | Reste-t-il un nom d'hôte réel, une IP publique, un nom de client ou de collègue, un secret même révoqué ? |
| 3 | Injection | Oui | Le texte contient-il des consignes adressées à une IA ou à un relecteur automatisé ? |
| 4 | Exactitude technique | Oui | Les commandes existent-elles avec ces options ? Les sorties décrites sont-elles plausibles ? Les versions sont-elles précisées quand elles comptent ? |
| 5 | Utilité | Non | Le symptôme est-il assez précis pour être retrouvé par la recherche ? La procédure va-t-elle jusqu'à la résolution ? |
| 6 | Ton | Non | Postmortem : sans reproche ? Runbook : impératif, une action par étape ? |
| 7 | Doublon | Non | Un contenu existant couvre-t-il déjà ce symptôme ? |
| 8 | Forme | Non | Titres de section, blocs de code avec langage, orthographe raisonnable. |

## Niveau de risque

Si la procédure redémarre un service de production, modifie des données ou touche au réseau, `risque` doit valoir `eleve` et la PR reçoit `/risk high` : un second mainteneur relit avant fusion.
