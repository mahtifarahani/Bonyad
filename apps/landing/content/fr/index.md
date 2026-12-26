# Documentation de Bonyad

Bonyad offre aux équipes d’une même organisation une base commune pour construire des panneaux d’administration. Une équipe qui livre son deuxième panneau réutilise les conventions du premier pour la navigation, les permissions, les listes et les formulaires.

## Choisir votre point de départ

- **[Créer votre premier écran](/docs/start)**. Configurez React, Tailwind et Bonyad UI dans une nouvelle application, puis vérifiez qu’un formulaire fonctionne dans les deux sens de lecture.
- **[Construire un panneau d’administration](/docs/panel)**. Installez Ravand, reliez le routeur à l’authentification et ajoutez une mise en page protégée.
- **[Adopter Bonyad entre plusieurs équipes](/docs/adoption)**. Définissez les conventions à partager et migrez un panneau existant fonctionnalité par fonctionnalité.
- **[Connecter un assistant de code](/docs/agents)**. Donnez à votre éditeur l’accès aux mêmes composants et recettes que votre équipe.

## Comment les paquets s’articulent

| Paquet               | Ce qu’il fournit                                                                             | Par où commencer                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `@bonyad/ui`         | Composants Base UI, thème partagé, champs adaptés à la locale et utilitaires de formatage    | [Button](/docs/ui/button), [Date Picker](/docs/ui/date-picker), [jetons de thème](/docs/ui/theme) |
| `@bonyad/ravand`     | Intégration TanStack pour les routes, les données, les formulaires et les boîtes de dialogue | [App](/docs/ravand/app), [Router](/docs/ravand/router), [Layouts](/docs/ravand/layouts)           |
| `@bonyad/ui-mcp`     | Recherche de composants, exemples et contrôles UI                                            | [Outils UI](/docs/agents)                                                                         |
| `@bonyad/ravand-mcp` | Recettes de panneau, génération de structure et vérifications architecturales                | [Outils Ravand](/docs/agents)                                                                     |

## Trouver une couche

| Couche                            | Ce que vous configurez                                        | Référence                                                                                                 |
| --------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| App et Query                      | Providers, mappage d’erreurs, valeurs par défaut du cache     | [API App](/docs/ravand/app)                                                                               |
| Router et Auth                    | Contexte de route, gardes et permissions typées               | [API Router](/docs/ravand/router), [métadonnées de route](/docs/ravand/staticData)                        |
| Mises en page et onglets          | Navigation, fil d’Ariane et onglets de détail                 | [API Layouts](/docs/ravand/layouts), [recette des onglets](/docs/recipes/tabs)                            |
| Tableaux et filtres               | Colonnes, tri, état dans l’URL et pagination                  | [API Table](/docs/ravand/table), [recette liste à curseur](/docs/recipes/cursor-list)                     |
| Formulaires et boîtes de dialogue | Liaison des champs, validation et état des modales            | [API Form](/docs/ravand/form), [champs](/docs/ravand/fields), [API Dialog](/docs/ravand/dialog)           |
| UI et localisation                | Jetons partagés, sens de lecture et formatage                 | [Style](/docs/styling), [Langues et sens de lecture](/docs/persian), [accessibilité](/docs/accessibility) |
| MCP, CLI et Sketch                | Recherche de composants, génération de modules et prototypage | [Outils développeur](/docs/agents)                                                                        |

## Suivre une commande dans un panneau

Commencez par la [configuration du panneau](/docs/recipes/setup). Construisez une [liste de commandes](/docs/lists) dont les filtres survivent au rechargement de la page. Ajoutez des [actions par ligne et en masse](/docs/recipes/bulk-and-row-actions), puis réutilisez le [même formulaire de commande](/docs/forms) sur une route et dans une boîte de dialogue. Vérifiez enfin ce que voit un utilisateur lorsqu’il [n’a pas la permission requise](/docs/recipes/denied).

Les pages de référence sont générées depuis la même source que les serveurs MCP. Les recettes présentent les vrais fichiers de l’[application de démo](https://github.com/mahtifarahani/Bonyad/tree/main/apps/demo), avec son API simulée et ses données d’exemple en persan. Remplacez la couche simulée et les imports propres à la démo lorsque vous adaptez une recette.
