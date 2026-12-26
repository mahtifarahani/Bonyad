# Adopter Bonyad entre plusieurs équipes

Commencez par une fonctionnalité que vos équipes reconstruisent sans cesse. Une liste de commandes constitue un bon pilote, car elle couvre la navigation, les permissions, les filtres, la validation et les mutations.

## Définir qui gère quoi

| Décision      | À partager dans toute l’organisation                                                               | À garder dans la fonctionnalité                                    |
| ------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Design visuel | [Variables de thème](/docs/styling), polices par langue, styles de focus                           | Contenu des pages et libellés des champs                           |
| Navigation    | [Mise en page protégée](/docs/panel), adaptateur d’erreurs et vocabulaire des permissions          | Métadonnées de route et permission requise                         |
| Données       | Réglages par défaut du client Query et mappage des erreurs API                                     | Clés de requête, schémas, paramètres d’appel et invalidation       |
| Édition       | [Conventions des champs de formulaire](/docs/ravand/fields) et comportement des boîtes de dialogue | Valeurs par défaut, règles de validation et mutation de sauvegarde |

Commencez avec une seule version des paquets dans chaque application. Gardez les montées de version dans la même revue que les tests rapides de la fonctionnalité pilote.

## Migrer un écran existant

1. Notez une URL de liste fonctionnelle, une modification valide et une route refusée. Conservez ces trois cas comme tests d’acceptation.
2. Installez [Bonyad UI](/docs/start). Importez sa feuille de style une seule fois au point d’entrée de l’application et vérifiez qu’aucun reset CSS n’entre en conflit. Limitez les surcharges de marque à la feuille de style de votre application.
3. Remplacez les champs un par un. Pour un champ montant, stockez le nombre dans l’état du formulaire et ne le formatez qu’à l’affichage. Testez avec des chiffres latins, persans et arabes. Voir [Langues et sens de lecture](/docs/persian).
4. Si l’application utilise déjà TanStack, réutilisez son client Query et son routeur. Comparez vos providers avec la [recette de configuration](/docs/recipes/setup) avant d’ajouter Ravand. Évitez de créer un second client dans une fonctionnalité.
5. Gardez les fichiers de route légers. Placez les requêtes et les schémas dans le module métier. Regroupez l’édition partagée dans un formulaire de commande capable de s’afficher sur une page ou dans une [boîte de dialogue](/docs/ravand/dialog).
6. Vérifiez les permissions côté API. Les gardes de route contrôlent uniquement la navigation et ne protègent jamais un point de terminaison serveur.

## Vérifier le pilote avant le déploiement

- Ouvrez le lien enregistré dans un nouvel onglet. Vérifiez que les mêmes filtres, le même tri et la même page s’appliquent.
- Enregistrez depuis la page et depuis la boîte de dialogue. Vérifiez que la liste se met à jour et qu’une requête en échec conserve le brouillon.
- Passez la [liste de contrôle clavier et accessibilité](/docs/accessibility) dans les deux sens de lecture. Faites valider la police, les dates et les unités monétaires par un locuteur natif.
- Répétez le pilote sur une deuxième fonctionnalité. Gardez les utilitaires locaux tant que trois vraies pages n’ont pas besoin du même comportement.

## Lancer l’application de référence

Depuis le [dépôt](https://github.com/mahtifarahani/Bonyad), utilisez Node 24 et la version de pnpm figée dans le manifeste racine.

<!-- code 1 -->

Ouvrez le [panneau local](http://localhost:5190). La démo s’appuie sur MSW pour vous permettre d’explorer les commandes, les journaux paginés par curseur et une page de rapports refusée sans serveur réel. Pour lancer les vérifications de structure et les tests de bout en bout depuis la racine du dépôt, compilez d’abord le workspace.

<!-- code 2 -->
