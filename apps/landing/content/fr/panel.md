# Construire un panneau d’administration avec Ravand

`@bonyad/ravand` complète `@bonyad/ui` pour construire des panneaux d’administration. Il relie TanStack Router, TanStack Query, TanStack Table et TanStack Form à `@bonyad/ui`, en préconfigurant les factories TanStack et en ajoutant la structure du panneau, les gardes d’authentification, les listes pilotées par l’URL, les champs de formulaire et les boîtes de dialogue impératives sans jamais masquer les API TanStack. **`@bonyad/ui` est requis** aux côtés de `@bonyad/ravand`.

Importez chaque fonctionnalité depuis son sous-chemin dédié (il n’existe pas d’export racine) :

| Sous-chemin              | Rôle                                                                                  | Référence                                 |
| ------------------------ | ------------------------------------------------------------------------------------- | ----------------------------------------- |
| `@bonyad/ravand/app`     | `RavandProvider`, `createQueryClient`, `ErrorsAdapter`                                | [Référence App](/docs/ravand/app)         |
| `@bonyad/ravand/router`  | `staticData` typé, `guard()`, `useCan`, `useMenu`, `useBreadcrumbs`, pages par défaut | [Référence Router](/docs/ravand/router)   |
| `@bonyad/ravand/layouts` | `MainLayout`, `MainLayoutError`, `PageLayout`, `TabLayout`                            | [Référence Layouts](/docs/ravand/layouts) |
| `@bonyad/ravand/table`   | `useAppTable`, `tableSearch`, `useTableSearch`, composants de tableau et cellules     | [Référence Table](/docs/ravand/table)     |
| `@bonyad/ravand/form`    | `useAppForm`, `Form`, `FormActions`, `useLeaveGuard`, champs liés `field.*`           | [Référence Form](/docs/ravand/form)       |
| `@bonyad/ravand/dialog`  | `createModal`, `showModal`, `FormDialog`, `ConfirmButton`, `showConfirm`              | [Référence Dialog](/docs/ravand/dialog)   |

## Installer et configurer

Si vous n’avez pas encore configuré `@bonyad/ui`, commencez par [Créer votre premier écran](/docs/start). Ajoutez ensuite `@bonyad/ravand` (avec `@bonyad/ui` et les dépendances paires TanStack) ainsi que `@bonyad/ravand-mcp` pour la CLI `ravand` (`ravand add`, `ravand check`) :

<!-- code 1 -->

Si vous codez avec un assistant IA (Claude Code, Cursor, Codex, ...), ajoutez **les deux** serveurs MCP à sa configuration : un panneau utilise `@bonyad/ui` et `@bonyad/ravand`, et `@bonyad/ravand-mcp` ne contient pas les composants UI (voir [Agents, serveurs MCP, CLI et Sketch](/docs/agents) pour `.mcp.json`) :

<!-- code 2 -->

Importez les deux feuilles de style une seule fois dans le fichier CSS d’entrée de votre application (par exemple `src/styles/index.css`). `@bonyad/ui/styles.css` inclut déjà Tailwind : n’ajoutez donc pas `@import "tailwindcss"` une seconde fois.

<!-- code 3 -->

Configurez le plugin Vite de TanStack Router avec `routeToken: '__layout'` pour que les fichiers de mise en page de dossier s’appellent `__layout.tsx` :

<!-- code 4 -->

## Adaptateur d’erreurs et client Query

Regroupez l’analyse des erreurs serveur dans un seul fichier (`src/modules/Panel/errors.ts`) afin que les formulaires, tableaux, boîtes de dialogue de confirmation et toasts partagent le même mappage :

<!-- code 5 -->

Passez cet adaptateur à `createQueryClient({ errors })`. Il retourne un `QueryClient` TanStack standard avec les réglages par défaut d’un panneau :

- Les requêtes ne se relancent pas au focus de la fenêtre, ne réessaient jamais les erreurs HTTP 4xx (via `errors.toStatus`) et réessaient les autres échecs deux fois au plus.
- Les mutations ne réessaient jamais.
- Les mutations réussies lisent `meta.successMessage` (affiche un toast Sonner) et `meta.invalidates` (invalide et attend chaque clé de requête).
- Les mutations en échec affichent un seul toast d’erreur, sauf si `meta.errorMessage === false`, si `errors.toFieldErrors(error)` a renvoyé des erreurs de champ, ou si l’erreur a été marquée comme traitée via `markErrorHandled(error)` (ce que `Form` et `ConfirmButton` de Ravand font automatiquement).

<!-- code 6 -->

Passez `config` à `createQueryClient({ errors, config })` pour surcharger n’importe quelle option de `QueryClientConfig` de TanStack.

## Authentification et permissions typées

Ravand ne stocke ni jetons ni état utilisateur. Déclarez plutôt votre union de permissions une fois par augmentation de module sur `@bonyad/ravand/router` afin que toute faute de frappe dans `staticData.permission` ou `useCan()` échoue à la compilation TypeScript, puis exposez un objet `RavandAuth` :

<!-- code 7 -->

Les gardes de route contrôlent uniquement la navigation côté client. Appliquez toujours vos vérifications de permissions sur vos points de terminaison serveur.

## Routeur et provider racine

Créez le client Query et le routeur dans `src/router.ts`, en passant `{ queryClient, auth }` dans le contexte du routeur et en enregistrant les pages par défaut `PendingPage`, `ErrorPage` et `NotFoundPage` de Ravand :

<!-- code 8 -->

Dans `src/main.tsx`, configurez la locale de Zod (utilisez `z.config(z.locales.fa())` pour les messages de validation en persan) et montez `QueryClientProvider` autour de `RouterProvider` :

<!-- code 9 -->

Montez `RavandProvider` dans `src/routes/__root.tsx`, à l’intérieur du routeur. Les modales ouvertes impérativement avec `showModal` peuvent ainsi utiliser `Link`, `useNavigate` et les autres hooks du routeur.

<!-- code 10 -->

`RavandProvider` monte en une seule fois `DirectionProvider`, `LocaleProvider`, `ThemeProvider`, `HotkeysProvider`, `ErrorsContext`, `ModalProvider` et le `Toaster` de Sonner : ne les remontez pas séparément. Il utilise par défaut `locale="en-US"` et `dir={localeDirection(locale)}` (`"ltr"`). Pour un panneau persan RTL, définissez `<html lang="fa" dir="rtl">` et passez `locale="fa-IR"`. Pour toute autre langue (comme l’allemand), passez `locale="de-DE"`, `currency="EUR"`, `strings` (textes de Ravand) et `uiStrings` (textes de `@bonyad/ui`) ; les clés absentes retombent sur l’anglais. Voir [Langues et sens de lecture](/docs/persian).

## Mise en page protégée et gardes

Placez `guard()` une seule fois sur la route de mise en page protégée sans segment d’URL `src/routes/(app)/__layout.tsx` :

<!-- code 11 -->

Passez `bottomNavigation` (optionnel) à `MainLayout` et `MainLayoutError` pour activer une barre de navigation inférieure animée sur mobile sous `md` (`variant: 'floating' | 'docked'`, `maxItems`, `showMore`, `labelVisibility`) avec prise en charge de la zone sûre iOS (`viewport-fit=cover`). Les entrées supplémentaires du menu passent dans un bouton « Plus » qui ouvre le tiroir latéral mobile, et chaque route peut s’inclure ou s’exclure via `staticData.menu.bottom`.

À chaque navigation sous `/(app)` :

1. Si `auth.isAuthenticated()` renvoie `false`, `guard()` redirige vers `${auth.loginPath}?redirect=<encoded current href>`.
2. Elle vérifie `staticData.permission` sur chaque route correspondante. Si l’une échoue à `auth.can(permission)`, elle lève `AccessDeniedError`.
3. `MainLayoutError` enveloppe `ErrorPage` dans `MainLayout` afin qu’un écran d’accès refusé conserve la barre latérale visible et permette de naviguer ailleurs.

`auth.isAuthenticated()` répond immédiatement. Si la session ne revient qu’après une requête (un jeton gardé en mémoire, un cookie de renouvellement), un utilisateur connecté passerait pour déconnecté en rechargeant la page. Passez `ready` et `guard()` l’attendra d’abord. Renvoyez toujours la même promesse, car `guard()` la demande avant chaque navigation. `refreshSession` doit se terminer normalement quand personne n’est connecté, et n’échouer que si la requête elle-même échoue : la route affiche alors sa page d’erreur.

<!-- code 12 -->

Dans les composants de page, ne dupliquez jamais le contrôle d’accès de la route : utilisez `useCan()` uniquement pour les éléments conditionnels d’interface comme des boutons d’action ou des colonnes :

<!-- code 13 -->

Consultez la [recette de configuration](/docs/recipes/setup) et la [recette de route refusée](/docs/recipes/denied) pour voir les fichiers complets de l’application de démo.

## Métadonnées de route et mises en page

`@bonyad/ravand/router` étend `StaticDataRouteOption` de TanStack Router avec cinq champs :

| Champ                                                                                     | Utilisé par                                                                                                                                      |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `title?: string`                                                                          | Libellé de barre latérale, d’onglet, fil d’Ariane (`useBreadcrumbs`), titre de `PageLayout` et `document.title`                                  |
| `icon?: RouteIcon`                                                                        | Icône Tabler affichée dans `MainLayout` via `useMenu()`                                                                                          |
| `permission?: Permission`                                                                 | Appliquée par `guard()` ; les routes sans permission sont masquées dans `useMenu()` et `TabLayout`                                               |
| `menu?: { order?: number; bottom?: boolean; shortTitle?: string; badge?: ComponentType }` | Ajoute une route sans paramètre à la barre latérale, triée par ordre croissant ; `badge` affiche un composant à côté du titre, comme un compteur |
| `tab?: { order?: number; badge?: ComponentType }`                                         | Ajoute une route enfant comme onglet lien dans le `TabLayout` parent                                                                             |

### Mise en page de section (`__layout.tsx`)

Le fichier `__layout.tsx` d’un dossier définit un titre commun pour le fil d’Ariane et une permission de section pour toutes les routes enfants :

<!-- code 14 -->

Rangez les routes imbriquées dans des dossiers avec un `__layout.tsx` plutôt que dans des fichiers plats à points comme `orders.new.tsx` sans mise en page `orders.tsx`, ce qui déclenche un bug du générateur du plugin TanStack Router.

### MainLayout

`MainLayout` rend le `Sidebar` de shadcn alimenté par `useMenu()` (un `Sheet` sur mobile) et un en-tête `SidebarInset` avec `SidebarTrigger`. Passez `brand` pour l’en-tête de la barre latérale et `toolbar` pour les contrôles de la barre supérieure, comme un menu utilisateur ou un déclencheur de palette de commandes.

### PageLayout

`PageLayout` ne rend que le cadre de page : un `Breadcrumb` issu de `useBreadcrumbs()` dès que la route est imbriquée (les titres identiques consécutifs d’une mise en page et de sa route index sont fusionnés), le `<h1>` de la page, une `description` optionnelle, `actions` et `children`. Il met aussi `document.title` à jour. Les liens du fil d’Ariane vers une liste qui appelle `useRememberList('orders', search)` l’ouvrent avec ses derniers filtres, son tri et sa page.

<!-- code 15 -->

Pour un chat, une carte ou un tableau, `fill` donne à la page exactement la hauteur de l’écran. La partie qui défile reçoit `min-h-0 flex-1 overflow-y-auto` :

<!-- code 16 -->

### TabLayout

Utilisez `TabLayout` comme composant d’une route parente dont les routes enfants déclarent `staticData.tab`. Chaque onglet rend un vrai `<Link>` : les onglets ont des URL, l’historique du navigateur fonctionne, et les onglets dont la `permission` échoue à `useCan()` sont masqués tandis que `guard()` continue de bloquer l’accès direct par URL.

<!-- code 17 -->

<!-- code 18 -->

Les routes enfants déclarent `staticData.tab` et ne rendent que le contenu de leur onglet (sans imbriquer un autre `PageLayout`) :

<!-- code 19 -->

Consultez la [recette des onglets](/docs/recipes/tabs) pour un exemple complet de vue détail.

## Structure de projet recommandée

Les panneaux Ravand gardent les fichiers de route légers et placent la logique métier dans des dossiers récursifs `src/modules/<Feature>/` :

<!-- code 20 -->

Conventions clés vérifiées par [`ravand check`](/docs/agents) :

- Les fichiers de route n’exportent que `Route` : aucun hook, composant ou fonction de requête.
- Les pages lisent les paramètres et la query string via `getRouteApi(...)` au lieu d’importer des fichiers de route.
- Les pages principales vivent dans `modules/<Feature>/Page.tsx` (en exportant `<Feature>Page`) ; les sous-pages vivent dans des sous-modules récursifs en PascalCase `modules/<Feature>/modules/<Sub>/Page.tsx` (en exportant `<Feature><Sub>Page`, singulier autorisé).
- Chaque composant vit dans `components/<Name>/<Name>.tsx` avec un fichier d’export `index.ts` (hors copies dans `components/ui`).
- Seuls `modules/<Feature>/api.ts` (ou un `api.ts` de sous-module) et `modules/API/` appellent le client HTTP ou `fetch`.
- Les imports entre modules (et vers les dossiers partagés `@/components`, `@/hooks`, `@/utils`) utilisent `@/...`, tandis que les imports internes à un module restent relatifs.

## Étapes suivantes

- Construisez des tableaux pilotés par l’URL et paginés dans [Listes et tableaux](/docs/lists).
- Construisez des formulaires réutilisables, la validation et des boîtes de dialogue dans [Formulaires et boîtes de dialogue](/docs/forms).
- Générez des fonctionnalités et vérifiez les conventions automatiquement avec [Serveurs MCP, CLI et Sketch](/docs/agents).
