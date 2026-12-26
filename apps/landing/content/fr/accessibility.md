# Accessibilité

`@bonyad/ui` vise le niveau **WCAG 2.2 AA** en RTL comme en LTR, en thème clair comme en thème sombre, avec une navigation complète au clavier. Chaque composant s’appuie sur les primitives de [Base UI](https://base-ui.com) et est vérifié par des audits automatiques `axe-core` dans les deux thèmes, des tests unitaires sur les rôles et noms ARIA, ainsi que des tests clavier dans Chromium.

## Ce que `@bonyad/ui` gère pour vous

### Contraste WCAG AA vérifié

Le thème OKLCH par défaut de Bonyad (`@bonyad/ui/styles.css`) corrige les insuffisances de contraste des thèmes neutres classiques afin que le texte atteigne WCAG AA (`4.5:1`) et que les contrôles non textuels atteignent `3:1` dans les deux thèmes :

- **Mode clair :**
  - `--primary-foreground` sur `--primary` : `5.10:1` (`6.16:1` au survol)
  - `--primary` sur `--background` : `4.78:1`
  - `--secondary-foreground` sur `--secondary` : `16.6:1`
  - `--muted-foreground` sur `--muted` : `5.26:1` (`5.63:1` sur `--background`)
  - `--destructive` sur sa teinte douce : `4.5:1+`
  - `--control-border-strong` (cases à cocher, radios) sur blanc : `3.64:1`
- **Mode sombre :**
  - `--primary-foreground` sur `--primary` : `6.42:1`
  - `--primary` sur `--card` : `6.13:1` (`5.75:1` sur `--popover`)
  - `--muted-foreground` sur `--popover` : `7.03:1`
  - `--destructive` sur sa teinte à 20 % : `4.9:1+`

Les popups flottants gardent `--popover` opaque sous leur effet `backdrop-filter` dépoli afin que le contraste du texte reste constant quel que soit le contenu qui défile derrière. Si vous surchargez des jetons de thème dans votre application, revérifiez ces paires premier plan / arrière-plan par rapport aux seuils AA.

### Mouvement réduit

`surfaces.css` respecte `@media (prefers-reduced-motion: reduce)`. Quand l’utilisateur demande moins d’animations, l’effet d’enfoncement au clic (`scale: none`) est désactivé sur les boutons, bascules, liens de pagination, cases à cocher, boutons radio, curseurs d’interrupteurs et sliders, et les durées de transition des curseurs passent à `0.01ms`.

### Libellés de lecteur d’écran localisés

Envelopper votre application dans `LocaleProvider` depuis `@bonyad/ui/locale` (ou `RavandProvider` dans un panneau) localise les libellés accessibles intégrés, dont les boutons de fermeture de boîte de dialogue (`Close` / `بستن`), les indicateurs de chargement (`Loading` / `در حال بارگذاری`), les liens de pagination, les contrôles de carrousel et les déclencheurs de barre latérale mobile, à partir de la `locale` active (et non de `dir`). L’anglais et le persan sont fournis d’origine ; pour une autre langue ou des libellés personnalisés, passez `strings` à `LocaleProvider` (ou `uiStrings` à `RavandProvider`). Définissez toujours `<html lang>` (par exemple `en`, `fa`, `de`, `ar`) en accord avec votre contenu pour que les lecteurs d’écran choisissent la bonne voix et les bonnes règles de prononciation (voir [Langues et sens de lecture](/docs/persian)).

### Navigation clavier en RTL

Bonyad corrige les primitives en amont là où la navigation clavier en RTL échouerait autrement :

- **[`Calendar`](/docs/ui/calendar) et [`JalaliCalendar`](/docs/ui/jalali-calendar) :** le focus DOM suit correctement le bouton du jour actif de DayPicker (`ref` transmis à `CalendarDayButton`), et les flèches suivent le sens de lecture actif : en RTL, `ArrowLeft` avance au jour suivant et `ArrowRight` revient au jour précédent.
- **[`DatePicker`](/docs/ui/date-picker) et [`DateRangePicker`](/docs/ui/date-range-picker) :** ouvrir le popover au clavier place directement le focus sur le jour sélectionné (ou aujourd’hui) et le rend au bouton déclencheur à la fermeture.
- **[`Carousel`](/docs/ui/carousel) :** les flèches horizontales suivent l’ordre visuel des diapositives en RTL comme en LTR.
- **[`NumberInput`](/docs/ui/number-input) et [`MoneyInput`](/docs/ui/money-input) :** modifier des chiffres dans un nombre regroupé par milliers replace le curseur au chiffre exact avant la frappe suivante.
- **[`FileDropzone`](/docs/ui/file-dropzone) :** garde le `<input type="file">` caché hors de l’ordre de tabulation (`tabIndex={-1}`, `aria-hidden`) et transmet `id` au bouton visible ; les fichiers choisis s’affichent en `role="listitem"` dans `ItemGroup` (`role="list"`) avec un libellé de suppression propre à chaque fichier.
- **[`Sidebar`](/docs/ui/sidebar) :** s’ouvre et se ferme au clavier avec `Ctrl+B` / `Cmd+B`.

## Règles essentielles dans votre application

Des primitives accessibles dépendent toujours d’une sémantique juste dans votre code applicatif. Appliquez ces règles : chacune provient directement de vrais audits d’accessibilité.

### 1. Passer `nativeButton={false}` lorsqu’un `Button` rend un lien

Le [`Button`](/docs/ui/button) de Base UI adopte par défaut la sémantique d’un `<button>` natif. Chaque fois que vous utilisez la prop `render` pour rendre un autre élément comme `<a>`, `<span>` ou un `<Link>` de routeur, ajoutez `nativeButton={false}` :

<!-- code 1 -->

Omettre `nativeButton={false}` applique des attributs de bouton natif incohérents sur un élément lien.

### 2. Relier libellés, descriptions et erreurs avec `Field`

Reliez chaque champ (y compris `DatePicker`, `NumberInput`, `MoneyInput`, `PasswordInput` et `FileDropzone`) à un [`FieldLabel`](/docs/ui/field) via des attributs `htmlFor` et `id` identiques. Propagez l’état de validation avec `data-invalid` sur `Field` et `aria-invalid` sur le contrôle focalisable, et affichez le message dans `FieldError` (qui rend `role="alert"`) :

<!-- code 2 -->

### 3. Garder un seul repère `<main>` et des titres clairs

- [`SidebarInset`](/docs/ui/sidebar) **est** l’élément `<main>` de la page. N’imbriquez jamais un autre `<main>` dans `SidebarInset`.
- Donnez un nom explicite aux repères de navigation (`<nav aria-label="Main navigation">`) lorsqu’une page comporte plusieurs `<nav>`.
- Rendez un seul `<h1>` par page, y compris sur les vues vides, 404 et d’accès refusé.

### 4. Nommer chaque boîte de dialogue, popover et bouton icône seul

- Incluez toujours `DialogTitle` dans [`Dialog`](/docs/ui/dialog) et `AlertDialogTitle` dans [`AlertDialog`](/docs/ui/alert-dialog). Si le design masque le titre visuellement, appliquez `className="sr-only"` au lieu de le supprimer.
- Donnez un `aria-label` à tout [`PopoverContent`](/docs/ui/popover) dépourvu de titre explicite (par exemple `<PopoverContent aria-label="Filter options">`).
- Fournissez toujours un `aria-label` sur les boutons contenant uniquement une icône :

<!-- code 3 -->

### 5. Marquer `aria-hidden` les indicateurs de chargement dans les boutons

[`Spinner`](/docs/ui/spinner) rend `role="status"` et un `aria-label` localisé (`Loading` / `در حال بارگذاری`) pour fonctionner seul. Dans un bouton qui affiche déjà un texte visible, masquez le spinner aux technologies d’assistance et posez plutôt `aria-busy` sur le bouton :

<!-- code 4 -->

### 6. Garder un libellé stable avec `aria-pressed` pour les bascules

Pour un bouton à deux états (changement de thème, filtre activé, affichage du mot de passe), gardez **un seul** nom accessible stable et indiquez l’état via `aria-pressed` plutôt que de changer le libellé au clic. [`PasswordInput`](/docs/ui/password-input) applique exactement ce motif (`aria-label={toggleLabel}` + `aria-pressed={visible}`).

### 7. Nommer les cases à cocher de sélection dans les tableaux

Dans les tableaux ou listes sélectionnables, donnez un `aria-label` descriptif à chaque [`Checkbox`](/docs/ui/checkbox) d’en-tête et de ligne :

<!-- code 5 -->

## Tester l’accessibilité dans votre application

Combinez deux niveaux de vérification pour repérer les régressions avant la mise en production :

### Tests de composants (Vitest + Testing Library)

Interrogez les éléments par leur rôle et leur nom accessibles (`getByRole`, `getByLabelText`) et pilotez les interactions avec `userEvent.tab()` et `userEvent.keyboard()` plutôt qu’en cliquant sur des nœuds DOM internes :

<!-- code 6 -->

### Audits de page complète (Playwright + `@axe-core/playwright`)

Exécutez `axe-core` dans un vrai Chromium en mode clair et sombre, y compris avec les boîtes de dialogue, menus et popovers ouverts, et testez les parcours clavier (comme les flèches du calendrier en RTL) que jsdom ne peut pas simuler :

<!-- code 7 -->

## Étapes suivantes

- Revoyez la configuration initiale de `DirectionProvider`, `LocaleProvider` et `<html lang dir>` dans [Démarrer](/docs/start).
- Consultez les jetons OKLCH complets et les styles de mouvement réduit dans [Style et thème](/docs/styling).
- Approfondissez `LocaleProvider`, les libellés UI localisés et les champs adaptés à la locale dans [Langues et sens de lecture](/docs/persian).
- Parcourez les primitives de formulaire et d’affichage superposé comme [Field](/docs/ui/field), [Dialog](/docs/ui/dialog) et [Popover](/docs/ui/popover).
