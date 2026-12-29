# Listes et tableaux

`@bonyad/ravand/table` associe TanStack Table v9 (`createTableHook`) aux paramètres de recherche de TanStack Router et aux composants de tableau de données de `@bonyad/ui`. Filtres, tri et pagination vivent dans l’URL afin que les rechargements, l’historique du navigateur et les liens partagés conservent la vue exacte de la liste.

## Fonctionnement d’une liste côté serveur

Toute liste alimentée par le serveur suit le même flux en quatre étapes :

1. **Déclarer le contrat d’URL** dans `schemas.ts` avec `tableSearch(...)`.
2. **Valider et nettoyer les paramètres** sur la route avec `validateSearch` et `search: { middlewares: tableSearchMiddlewares(schema) }`.
3. **Traduire les paramètres de recherche en paramètres API** dans `api.ts` avec `queryOptions`.
4. **Relier la route au tableau** dans `Page.tsx` en déstructurant `useTableSearch(route, schema)` dans `useAppTable(...)`.

Ne stockez jamais les filtres, l’ordre de tri ou le numéro de page dans un `useState` React.

## Définir le schéma d’URL avec `tableSearch`

`tableSearch()` retourne un schéma Zod couvrant les filtres, le tri et la pagination. Toute valeur invalide dans la chaîne de requête retombe automatiquement sur sa valeur par défaut sans casser la route.

<!-- code 1 -->

### Schémas de filtres pris en charge

`table.DataTableToolbar` lit le type Zod de chaque filtre et son `.meta({ label, options, placeholder })` pour générer le contrôle adapté :

| Schéma                              | Contrôle dans la barre d’outils                                                     | Valeur dans l’URL                 |
| ----------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------- |
| `z.string().optional()`             | Champ de recherche texte avec anti-rebond                                           | `q=ORD-1001`                      |
| `z.enum([...]).optional()`          | Liste déroulante simple (`options` associe valeurs et libellés)                     | `status=paid`                     |
| `z.array(z.enum([...])).optional()` | Popover de sélection multiple à facettes                                            | `status=["paid","pending"]`       |
| `z.boolean().optional()`            | Sélecteur oui/non                                                                   | `active=true`                     |
| `z.number().optional()`             | `NumberInput`                                                                       | `minTotal=500000`                 |
| `dateRange().optional()`            | `DateRangePicker` (calendrier de la locale : jalali en `fa-IR`, grégorien ailleurs) | `createdAt=2026-01-01~2026-01-31` |

Options de `tableSearch` :

- `filters` : dictionnaire associant chaque clé d’URL à un schéma Zod.
- `sort` : noms de champs triables autorisés (`sort=total` croissant, `sort=-total` décroissant).
- `defaultSort` : tri par défaut, par exemple `'-createdAt'`.
- `pageSize` : nombre de lignes par page par défaut (`20` par défaut).
- `pageSizes` : choix proposés dans le sélecteur de pagination (`[10, 20, 50, 100]` par défaut).
- `pagination` : `'offset'` (par défaut, `page` numérotée à partir de 1) ou `'cursor'` (chaîne `cursor`).

## Attacher le schéma à la route

Passez `ordersSearch` à `validateSearch` et enregistrez `tableSearchMiddlewares(ordersSearch)`. Le middleware retire les valeurs par défaut (`page=1`, `pageSize` par défaut et `defaultSort`) afin de garder des liens courts (`/orders` au lieu de `/orders?page=1&pageSize=10&sort=-createdAt`).

<!-- code 2 -->

## Mapper les paramètres vers votre API

Gardez la traduction de la query string dans `api.ts` afin que les noms de paramètres serveur ne fuitent jamais dans les pages. Utilisez `parseDateRange()` pour découper une chaîne `dateRange()` en `{ from, to? }` :

<!-- code 3 -->

## Définir les colonnes et les cellules

Construisez les colonnes avec `createAppColumnHelper<T>()`, qui expose les composants d’en-tête et de cellule pré-enregistrés de Ravand :

<!-- code 4 -->

Détails sur les colonnes :

- `header.DataTableColumnHeader` n’affiche le menu de tri croissant/décroissant/masquer que lorsque l’identifiant de la colonne figure dans le tableau `sort` de `tableSearch` (ou sur toute colonne triable d’un tableau en mémoire). Ajoutez `meta: { label: '...' }` sur les colonnes ayant un en-tête JSX afin que le menu de visibilité des colonnes affiche un libellé lisible.
- Une colonne d’affichage avec `id: 'actions'` reste automatiquement épinglée à la fin en ligne lors du défilement horizontal.
- `selectColumn<T>()` ajoute les cases à cocher de sélection par page et par ligne. Comme `useAppTable` utilise `row.id` comme `getRowId` par défaut, la sélection survit aux changements de page.

Composants de cellule intégrés (tous affichent `—` pour `null`, `undefined` ou `''`) :

| Cellule            | Rendu                                                                         | Props supplémentaires                                                          |
| ------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `cell.TextCell`    | Chaîne de texte simple                                                        | —                                                                              |
| `cell.LtrCell`     | Texte gauche-à-droite dans une vue RTL (codes, e-mails, téléphones)           | `digits`                                                                       |
| `cell.NumberCell`  | Chiffres de la locale avec séparateurs (`tabular-nums`)                       | `options?: Intl.NumberFormatOptions`                                           |
| `cell.MoneyCell`   | Montant formaté selon `locale` et `currency` (`$1,250.00`, `۱٬۲۵۰٬۰۰۰ تومان`) | `unit?: string`, `currency?: string`                                           |
| `cell.DateCell`    | Date de la locale (`Dec 1, 2026`, `۱۰ آذر ۱۴۰۵`)                              | `withTime?: boolean`                                                           |
| `cell.StatusCell`  | `@bonyad/ui/badge` avec libellé et variante mappés                            | `labels`, `variants?` (`default` \| `secondary` \| `destructive` \| `outline`) |
| `cell.BooleanCell` | Icône coché/croix avec texte pour lecteur d’écran                             | `yes?`, `no?`                                                                  |

## Rendre la page de liste

Déstructurez `useTableSearch(route, schema)` dans `useAppTable`. Passez `placeholderData: keepPreviousData` à `useQuery` afin que les lignes précédentes restent affichées avec un indicateur dans l’angle pendant le chargement de la page ou du filtre suivant.

<!-- code 5 -->

### Ce que gère chaque élément du tableau

- `useTableSearch` : lit `pagination` et `sorting` depuis l’URL, navigue avec `replace: true` et revient à la page 1 (ou vide `cursor`) dès qu’un filtre, un tri ou une taille de page change.
- `table.DataTableToolbar` : génère les contrôles de chaque filtre déclaré dans `tableSearch`, un bouton de réinitialisation dès qu’un filtre est actif, des `actions` optionnelles en fin de ligne et le menu de visibilité des colonnes (`viewOptions={false}` le masque). Passez une fonction de rendu pour remplacer les contrôles générés tout en conservant le bouton d’effacement et les options de colonnes :

<!-- code 6 -->

- `table.DataTable` : gère automatiquement tous les états de requête : lignes squelettes pendant `isPending`, état vide d’erreur avec bouton Réessayer s’appuyant sur `ErrorsAdapter.toMessage`, état vide filtré avec bouton d’effacement des filtres, état vide sans filtre (`emptyTitle` remplace le message par défaut) et voile atténué avec indicateur de chargement lorsque `isFetching && !isPending`.
- `table.DataTableSelectionBar` : n’apparaît que lorsque des lignes sont sélectionnées via `selectColumn()`, affiche le compteur et un bouton d’annulation, et transmet `(rows, clear)` à vos boutons d’actions en masse.

Consultez la [recette de liste par offset](/docs/recipes/offset-list) et la [recette des actions par ligne et en masse](/docs/recipes/bulk-and-row-actions).

## Pagination par curseur

Pour les flux en ajout continu ou les grandes tables sans nombre total de lignes, définissez `pagination: 'cursor'` dans `tableSearch`. L’URL utilise alors `cursor` au lieu de `page` :

<!-- code 7 -->

Sur la page, omettez `rowCount` et passez les curseurs renvoyés par l’API à `table.DataTablePagination` :

<!-- code 8 -->

Passez `prev: ''` lorsque la page précédente est la première page (ce qui retire `?cursor` de l’URL), et `null` ou `undefined` pour désactiver le bouton. Voir la [recette de liste à curseur](/docs/recipes/cursor-list).

`next` et `prev` acceptent aussi une fonction, pour une API sans curseur précédent où la page garde les curseurs déjà parcourus :

<!-- code 9 -->

Pour une liste qui s’allonge, passez le résultat de `useInfiniteQuery` à `loadMore`. Un seul bouton pour charger la suite remplace alors les pages et la taille de page :

<!-- code 10 -->

## Actions par ligne et actions en masse

Associez `OrderRowActions` et `DataTableSelectionBar` à `ConfirmButton` de `@bonyad/ravand/dialog` pour les opérations destructrices :

<!-- code 11 -->

Pour les actions en masse, appelez `clear()` (passé en deuxième argument de `DataTableSelectionBar`) une fois la mutation réussie afin de refermer la barre après la suppression des lignes.

## Tableaux en mémoire et cellules personnalisées

Pour les petits tableaux dans un onglet de détail ou une boîte de dialogue qui n’ont besoin ni d’état dans l’URL ni de pagination, appelez directement `useAppTable({ columns, data })` :

<!-- code 12 -->

Pour enregistrer des cellules ou en-têtes propres à votre projet, étendez `ravandTableOptions` avec `createTableHook` de TanStack Table v9 dans `src/modules/Panel/table.ts` :

<!-- code 13 -->

Notez que `@bonyad/ravand` cible TanStack Table v9, où l’état du tableau se lit via `table.state` plutôt que `table.getState()`. Consultez la [référence de l’API Table](/docs/ravand/table) pour la liste complète des exports.
