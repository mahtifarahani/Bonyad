# Agents, serveurs MCP, CLI et Sketch

Bonyad fournit directement sa documentation, ses recettes, son générateur et ses règles de vérification aux assistants de code depuis la même chaîne de build qui alimente les pages de référence. Tout reste synchronisé avec le code source de `@bonyad/ui`, `@bonyad/ravand` et `apps/demo`.

## Connecter les serveurs MCP

Bonyad propose deux serveurs [Model Context Protocol](https://modelcontextprotocol.io) en lecture seule : chacun couvre son propre paquet, et aucun des deux n’est importé par votre application :

- **`@bonyad/ui-mcp`** : apprend `@bonyad/ui` à un assistant IA (recherche de composants en anglais ou en persan, exemples, documentation des utilitaires `locale`/`persian`/`theme`) et vérifie son travail (`ui_doctor` / `bonyad-ui doctor`).
- **`@bonyad/ravand-mcp`** : apprend `@bonyad/ravand` à un assistant IA avec des recettes testées et des signatures TSDoc, et fournit aussi la CLI `ravand` (`ravand add`, `ravand check`), utile avec ou sans IA.

Installer un paquet MCP ne produit aucun effet tant que vous ne l’ajoutez pas à la configuration MCP de votre assistant. Votre application fonctionne sans serveur MCP, et un serveur MCP ne remplace jamais `@bonyad/ui` ni `@bonyad/ravand`.

- **Un site ou une application** (`@bonyad/ui`) : configurez `@bonyad/ui-mcp`.
- **Un panneau d’administration** (`@bonyad/ui` + `@bonyad/ravand`) : configurez **les deux** serveurs `@bonyad/ui-mcp` et `@bonyad/ravand-mcp` (`@bonyad/ravand-mcp` ne contient pas les composants UI).

Pour Claude Code :

<!-- code 1 -->

Pour Cursor, Windsurf, Codex ou `.mcp.json` (les deux serveurs) :

<!-- code 2 -->

Si vous les installez en dépendances de développement (`pnpm add -D @bonyad/ui-mcp @bonyad/ravand-mcp`), lancez directement les binaires `bonyad-ui-mcp` et `bonyad-ravand-mcp`. Dans le monorepo Bonyad lui-même, `.mcp.json` exécute les fichiers compilés (`packages/ui-mcp/dist/index.js` et `packages/ravand-mcp/dist/index.js`) après `pnpm build`.

### Transport Streamable HTTP

Les deux paquets fournissent aussi des serveurs Streamable HTTP sans état pour les environnements hébergés ou partagés :

| Paquet               | Binaire                  | Port par défaut | Point de terminaison et état   |
| -------------------- | ------------------------ | --------------- | ------------------------------ |
| `@bonyad/ui-mcp`     | `bonyad-ui-mcp-http`     | `PORT=3939`     | `MCP_PATH=/mcp`, `GET /health` |
| `@bonyad/ravand-mcp` | `bonyad-ravand-mcp-http` | `PORT=3940`     | `MCP_PATH=/mcp`, `GET /health` |

Les corps POST sont plafonnés à 1 Mio (413 en cas de dépassement, 400 pour un JSON invalide). Aucun des deux binaires HTTP n’intègre d’authentification : placez TLS et une authentification devant eux si vous les exposez hors de localhost.

## Outils de `@bonyad/ui-mcp`

| Outil                | Rôle                                                                                                                                                                                                                                                                                                                                                                 | Arguments clés                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `ui_list_components` | Liste les composants par catégorie (shadcn brut ou ajout Bonyad) ainsi que les utilitaires `locale`, `persian` et `theme`                                                                                                                                                                                                                                            | `kind` (`shadcn` \| `addition`), `category`, `includeRules`                         |
| `ui_find_component`  | Recherche les composants et utilitaires correspondant à des descriptions en anglais ou en persan (avec normalisation, racinisation et recherche floue)                                                                                                                                                                                                               | `need` ou `needs[]` (1–10), `limit`                                                 |
| `ui_get_component`   | Renvoie le chemin d’import, les exports, les variantes `tv`, les parties `data-slot`, les props et les exemples ; résout aussi `locale`, `persian`, les noms d’utilitaires (comme `formatMoney`) et `theme`                                                                                                                                                          | `name` ou `names[]` (1–10), `detail` (`compact` \| `examples` \| `full`), `example` |
| `ui_doctor`          | Audite un dossier d’application : dépendances, feuille de style, `<html dir>` et `<html lang>`, alignement `DirectionProvider`/`LocaleProvider`/`RavandProvider`, imports par sous-chemin, `render` UI SDK au lieu de `asChild`, icônes Tabler, `tailwind-variants`, classes logiques RTL, jetons de thème, boutons à icône seule sans nom et fichiers shadcn copiés | `appDir` (chemin absolu), `files[]` optionnel                                       |

## Outils de `@bonyad/ravand-mcp`

| Outil                   | Rôle                                                                                                                                                                                                  | Arguments clés                                                                                                                                                                                          |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ravand_find`           | Recherche classée dans les recettes, exports, liaisons de champs et `staticData` de route en anglais ou en persan, avec indications d’outil suivant                                                   | `query`, `limit` (`8` par défaut)                                                                                                                                                                       |
| `ravand_list_recipes`   | Liste toutes les recettes fonctionnelles de la démo avec leur nombre de fichiers                                                                                                                      | `includeRules`                                                                                                                                                                                          |
| `ravand_get_recipe`     | Renvoie les vrais fichiers de démo et les notes d’une recette (`setup`, `offset-list`, `bulk-and-row-actions`, `cursor-list`, `form`, `tabs`, `denied`)                                               | `slug`, filtre de sous-chaîne de chemin `files[]` optionnel                                                                                                                                             |
| `ravand_get_page_ideas` | Renvoie des idées de mise en page issues de vrais panneaux d’admin (tableau de bord, rapport, liste, détail, file de travail, tableau kanban, paramètres, mobile) : des pistes, pas des modèles figés | `page` (omettez-le pour les questions de départ et les types de page)                                                                                                                                   |
| `ravand_get_api`        | Renvoie les signatures TSDoc et exemples des exports, un index compact de module (`table`, `form`, …), `fields` / `field.<Name>` ou `staticData`                                                      | `name` ou `names[]` (1–10), `includeTypes`                                                                                                                                                              |
| `ravand_scaffold`       | Génère les fichiers d’un module métier et les notes d’intégration suivantes sans écrire sur le disque                                                                                                 | `feature`, `kinds[]` (`list`, `form`, `dialog`, `tabs`), `title`, `itemTitle`, `layout`, `client`, `locale` (toute balise BCP 47, ex. `fa-IR`, `en-US`, `de-DE`, `ar-EG`), `routing` (`file` \| `code`) |
| `ravand_check`          | Exécute les règles de structure Ravand sur une application ou des chemins précis sous `src/`                                                                                                          | `appDir` (chemin absolu), `files[]` optionnel                                                                                                                                                           |

Tous les outils des deux serveurs sont en lecture seule (`readOnlyHint: true`), et les deux serveurs embarquent des `instructions` intégrées pour indiquer aux agents quand appeler chaque outil.

## CLI `ravand`

`@bonyad/ravand-mcp` expose aussi la CLI `ravand` pour les développeurs et les pipelines CI, propulsée exactement par le même code de génération et de contrôle que les outils MCP :

<!-- code 3 -->

### Options de `ravand add`

`ravand add <list|form|dialog|tabs>... <Feature>` écrit sous `src/` par défaut, refuse d’écraser les fichiers existants sans `--force`, et affiche les étapes d’intégration restantes (comme remplacer les types d’exemple).

Une fonctionnalité reprend la langue, le routage et la mise en page du panneau. Tant que le panneau garde les fichiers écrits par `ravand add panel`, la commande déclare et accorde aussi les permissions (`modules/Panel/auth.ts`), ajoute les routes par code à `router.ts`, écrit des données simulées (`mocks/handlers/`) et indique ce qu’elle a modifié. Si vous avez remanié un fichier, elle affiche à la place les lignes à coller :

| Option                   | Par défaut                                                                     | Rôle                                                                                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--title <text>`         | Nom de la fonctionnalité                                                       | Titre de la liste, du menu et de la section                                                                                                                                                   |
| `--item-title <text>`    | Nom de la fonctionnalité au singulier                                          | Titre d’entité au singulier pour les vues création/édition/détail                                                                                                                             |
| `--layout <id>`          | Celle du panneau, sinon `(app)`                                                | Dossier de route de mise en page protégée ou identifiant de route parente                                                                                                                     |
| `--client <import>`      | `@/modules/API/client`                                                         | Module client HTTP exportant `request` et `toSearchParams`                                                                                                                                    |
| `--locale <bcp47>`       | `en-US` (ou `fa-IR` si `--title`/`--item-title` contient des lettres persanes) | Locale BCP 47 (`fa-IR`, `en-US`, `de-DE`, `ar-EG` ; les formes courtes `fa`/`en` fonctionnent). `fa*` génère des libellés persans ; toute autre locale génère des libellés anglais à traduire |
| `--routing <file\|code>` | Celui du panneau, sinon `file`                                                 | Routes fichiers sous `src/routes/`, ou `modules/<Feature>/routes.tsx` pour le routage par code. Utile seulement pour un nouveau panneau ou pour forcer un choix                               |
| `--dir <path>`           | `src`                                                                          | Dossier source cible                                                                                                                                                                          |
| `--dry-run`              | `false`                                                                        | Affiche les fichiers générés sans les écrire                                                                                                                                                  |
| `--force`                | `false`                                                                        | Écrase les fichiers existants                                                                                                                                                                 |

Dans votre propre routeur par code, définissez `trailingSlash: 'preserve'` dans `createRouter` pour que les liens d’onglets index passent la vérification de types. Le panneau généré l’a déjà.

### Règles de `ravand check`

`ravand check [dir]` ignore `mocks/`, `test/`, les fichiers de test/story et `*.gen.ts`, et applique des règles d’architecture strictes :

| Règle             | Ce qu’elle impose                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `package-subpath` | Uniquement des imports `@bonyad/ravand/{app,router,table,form,layouts,dialog}` et `@bonyad/ui/<name>`                                                     |
| `module-import`   | Les imports entre modules, partagés (`@/components`, `@/hooks`, `@/utils`) et route-vers-module utilisent `@/...` ; les imports internes restent relatifs |
| `module-folder`   | Chaque fonctionnalité et sous-module imbriqué sous `modules/` est un dossier en PascalCase (`modules/<Feature>/modules/<Sub>/`)                           |
| `route-file`      | Les fichiers de route exportent uniquement `Route` (aucun hook, composant ni fonction utilitaire)                                                         |
| `page-name`       | La page principale est `modules/<Feature>/Page.tsx` (`<Feature>Page`) ; les sous-pages vivent dans `modules/<Feature>/modules/<Sub>/Page.tsx`             |
| `component-file`  | Chaque composant vit dans `components/<Name>/<Name>.tsx` avec un export `index.ts` (hors copies dans `components/ui`)                                     |
| `http-client`     | Seuls `modules/<Feature>/api.ts` (ou un `api.ts` de sous-module) et `modules/API/` appellent le client HTTP ou `fetch`                                    |
| `icons`           | Aucun import de `lucide-react` (utilisez `@tabler/icons-react`)                                                                                           |
| `class-utils`     | Aucun `cva`, `clsx`, `tailwind-merge` ni `@/lib/utils` hors copies dans `components/ui`                                                                   |
| `escape-reason`   | Toute exception volontaire doit préciser sa raison                                                                                                        |

Pour documenter une exception intentionnelle, ajoutez un commentaire sur la ligne précédente (ou sur la même ligne) :

<!-- code 4 -->

`ravand check` ignore cette ligne et signale le nombre total d’exceptions afin que l’équipe puisse les revoir dans le temps.

## Fichiers livrés dans les paquets

Même sans MCP, les agents travaillant dans une application peuvent lire la documentation embarquée dans `node_modules` :

- **`AGENTS.md`** : blocs d’instructions concis dans `node_modules/@bonyad/ui/AGENTS.md` et `node_modules/@bonyad/ravand/AGENTS.md`, prêts à être copiés ou référencés dans le fichier `AGENTS.md` de votre projet.
- **Fichiers `llms.txt` et docs Markdown des paquets** : `@bonyad/ui/llms.txt`, `@bonyad/ui/llms-full.txt`, `@bonyad/ui/docs/*` et les exports correspondants de `@bonyad/ravand` (`dist/llms.txt`, `dist/docs/fields.md`, `dist/docs/staticData.md`, `dist/docs/recipes/*.md`).
- **Skills** : définitions de skills TanStack Intent sous `packages/ui/skills/` (`ui-setup`, `ui-components`, `ui-theme`) et `packages/ravand/skills/` (`ravand-setup`, `ravand-routes`, `ravand-list-page`, `ravand-form`, `ravand-dialogs`, `ravand-hotkeys`).

## Sketch

Sketch (`apps/sketch`) est un outil de prototypage par chat pour les écrans de panneau d’administration, inclus dans le dépôt Bonyad. Un chef de produit ou un designer décrit un écran en persan ; un agent construit un vrai prototype interactif avec des données fictives et affiche un aperçu en direct à côté du chat. Les parties prenantes peuvent pointer un élément rendu, laisser un commentaire, éditer le texte sur place, parcourir les versions et valider l’écran, ce qui génère un `summary.md` clair de la spécification convenue.

**Attribution** : Sketch est basé sur Sketch par Vigen & Mahdi ([47vigen.com](https://47vigen.com)), publié sous licence MIT avec attribution (voir `apps/sketch/LICENSE` et `apps/sketch/NOTICE`, qui documentent également les composants en amont adaptés de `vercel-labs/fx0`, `dyad`, `react-grab`, `shadcn` et `motion-primitives`).

### Comment Sketch utilise Bonyad

- **De vrais panneaux Ravand** : le cadre d’aperçu (`apps/sketch/preview/mini-panel.tsx`) exécute une application TanStack Router avec `RavandProvider`, `guard()` et `MainLayout`. Chaque discussion génère une démo sous `apps/sketch/demos/<chat>/` contenant `example.tsx` et `files/` (`routes.tsx`, `modules/<Feature>/...`, `mock-api.ts`).
- **Agent connecté via MCP** : chaque session se connecte aux deux serveurs MCP `bonyad-ui` et `bonyad-ravand` et peut consulter `apps/demo/src`, `packages/ui/src`, `packages/ravand/src` et `docs/`.
- **Contrôles automatiques à chaque écriture** : Sketch vérifie les fichiers générés (`apps/sketch/server/lint/`) pour les imports par sous-chemin, les icônes Tabler valides, les jetons de thème, les classes logiques RTL, les textes persans et les règles `ravand check`, puis valide l’aperçu en direct dans Chromium sans tête.

### Lancer Sketch en local

Depuis la racine du dépôt Bonyad :

<!-- code 5 -->

Définissez `AGENT_BASE_URL`, `AGENT_API_KEY` et `AGENT_MODEL` (tout point de terminaison compatible Anthropic) dans `apps/sketch/.env.local`. Les réglages optionnels incluent `AGENT_EFFORT` (`low`, `medium`, `high`, `xhigh`, `max`) et `FIGMA_TOKEN`. Démarrez ensuite l’application :

<!-- code 6 -->

L’interface de chat et l’API écoutent sur `http://localhost:6010` et le serveur d’aperçu en direct sur `http://localhost:6011`. Les discussions, instantanés et états d’agent sont enregistrés sous `apps/sketch/.sketch/`.

Pour exécuter Sketch dans Docker (avec Chromium et les serveurs MCP compilés) sur le port `4222` (aperçu sur `4223`) :

<!-- code 7 -->

## Guides associés

- Démarrez une nouvelle application UI dans [Créer votre premier écran](/docs/start).
- Configurez le routage, l’authentification et les mises en page de Ravand dans [Construire un panneau d’administration](/docs/panel).
- Suivez un plan de déploiement progressif dans [Adopter Bonyad entre plusieurs équipes](/docs/adoption).
