# Style et thème

`@bonyad/ui` stylise ses composants avec Tailwind CSS v4, des propriétés personnalisées CSS en OKLCH et [tailwind-variants](https://www.tailwind-variants.org). Tout passe par un unique import de feuille de style (`@bonyad/ui/styles.css`) qui fournit une palette claire et sombre inspirée de HeroUI, une hiérarchie de surfaces, des piles de polices adaptées au système d’écriture, des animations tactiles et un contraste WCAG AA dès le départ.

## Structure de `@bonyad/ui/styles.css`

Importer `@bonyad/ui/styles.css` dans le fichier CSS d’entrée de votre application charge les couches internes suivantes dans l’ordre :

<!-- code 1 -->

Dans le paquet, ce point d’entrée assemble :

1. **`globals.css`** : importe `tailwindcss`, `tw-animate-css` et `shadcn/tailwind.css`, déclare `@custom-variant dark (&:is(.dark *));` et associe les variables CSS sémantiques aux jetons `@theme inline` de Tailwind.
2. **`fonts.css`** : enregistre la police variable embarquée `YekanBakh` (`YekanBakh-VF.woff2`, graisses `100 900`, `font-display: swap`).
3. **`theme.css`** : l’unique fichier de marque ; il définit les palettes OKLCH claire (`:root:not(.dark)`) et sombre (`.dark`), l’échelle de surfaces, les rayons, les ombres, les courbes d’animation et les piles de polices par écriture (`--ui-font-fa`, `--ui-font-en`).
4. **`surfaces.css`** : finitions de composants à spécificité nulle (`:where(...)`) dans `@layer components` : mise à l’échelle tactile au clic, léger reflet sur les boutons primaires pleins, ombres renforcées sur les modales, popups en verre dépoli, curseurs à ressort sur les interrupteurs et sliders, et repli `prefers-reduced-motion`.
5. **`cursor.css`** : rétablit `cursor: pointer` sur les éléments interactifs actifs (`button`, `[role="button"]`, onglets, entrées de menu, cases à cocher, radios, interrupteurs, combobox, `label[for]`, `summary`, `select`), en compensant le reset `cursor: default` de Tailwind v4 sur les boutons.
6. **`@source '../'`** : indique à Tailwind CSS v4 d’analyser automatiquement les classes compilées des composants de `@bonyad/ui`.

Comme chaque règle de `surfaces.css` utilise `:where(...)` dans `@layer components`, toute classe utilitaire Tailwind passée via `className` (`@layer utilities`) la surcharge proprement sans bataille de spécificité.

## Jetons de couleur sémantiques

Utilisez les classes sémantiques Tailwind (`bg-background`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`) plutôt que des codes hexadécimaux en dur, des littéraux `oklch(...)` ou des couleurs brutes de la palette Tailwind (`bg-blue-500`, `text-emerald-600`).

### Palette et hiérarchie des surfaces

Bonyad suit une échelle d’élévation précise afin que les surfaces se distinguent nettement en mode clair comme en mode sombre :

- **Mode clair :** fond légèrement froid (`--background`) → cartes, champs et popovers blanc pur (`--card`, `--field-surface`, `--popover`) soulignés par de fines bordures et des ombres douces à plusieurs niveaux.
- **Mode sombre :** fond profond (`--background`) → cartes surélevées (`--card`) → popovers encore plus hauts (`--popover`), chacun avec une bordure fine et un liseré lumineux supérieur interne de `1px`.

| Jeton                    | Exemple d’utilitaire        | Clair (`:root:not(.dark)`) | Sombre (`.dark`)         | Rôle                                            |
| ------------------------ | --------------------------- | -------------------------- | ------------------------ | ----------------------------------------------- |
| `--background`           | `bg-background`             | `oklch(0.978 0.002 260)`   | `oklch(0.125 0.006 260)` | Fond de page                                    |
| `--foreground`           | `text-foreground`           | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Texte courant par défaut                        |
| `--card`                 | `bg-card`                   | `oklch(1 0 0)`             | `oklch(0.165 0.007 260)` | Cartes et blocs surélevés                       |
| `--card-foreground`      | `text-card-foreground`      | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Texte dans les cartes                           |
| `--popover`              | `bg-popover`                | `oklch(1 0 0)`             | `oklch(0.2 0.008 260)`   | Boîtes de dialogue, menus, popovers             |
| `--popover-foreground`   | `text-popover-foreground`   | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Texte dans les couches superposées              |
| `--primary`              | `bg-primary`                | `oklch(0.488 0.217 262)`   | `oklch(0.66 0.18 256)`   | Bleu électrique de marque                       |
| `--primary-foreground`   | `text-primary-foreground`   | `oklch(1 0 0)`             | `oklch(0.125 0.006 260)` | Texte sur surface primaire                      |
| `--secondary`            | `bg-secondary`              | `oklch(0.955 0.005 260)`   | `oklch(0.24 0.009 260)`  | Surface neutre douce (`variant="secondary"`)    |
| `--secondary-foreground` | `text-secondary-foreground` | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Texte sur surface secondaire                    |
| `--muted`                | `bg-muted`                  | `oklch(0.955 0.004 260)`   | `oklch(0.215 0.008 260)` | Remplissages et bandeaux discrets               |
| `--muted-foreground`     | `text-muted-foreground`     | `oklch(0.5 0.012 260)`     | `oklch(0.71 0.01 260)`   | Texte secondaire et d’aide (contraste AA)       |
| `--accent`               | `bg-accent`                 | `oklch(0.955 0.006 260)`   | `oklch(0.25 0.01 260)`   | Fond au survol et sur élément actif             |
| `--accent-foreground`    | `text-accent-foreground`    | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Texte sur fond accentué                         |
| `--destructive`          | `text-destructive`          | `oklch(0.535 0.215 25)`    | `oklch(0.72 0.17 22)`    | Erreurs et actions destructrices (contraste AA) |
| `--success`              | `text-success`              | `oklch(0.5 0.136 150)`     | `oklch(0.77 0.18 152)`   | Terminé, validé                                 |
| `--warning`              | `text-warning`              | `oklch(0.53 0.133 53)`     | `oklch(0.82 0.155 75)`   | Demande de l’attention                          |
| `--info`                 | `text-info`                 | `oklch(0.51 0.112 238)`    | `oklch(0.77 0.125 235)`  | En cours, information neutre                    |
| `--border`               | `border-border`             | `oklch(0.905 0.004 260)`   | `oklch(1 0 0 / 8%)`      | Séparateurs fins et contours de cartes          |
| `--input`                | `border-input`              | `oklch(0.88 0.006 260)`    | `oklch(1 0 0 / 12%)`     | Bordures des champs de saisie                   |
| `--ring`                 | `ring-ring`                 | `var(--primary)`           | `var(--primary)`         | Anneaux de focus                                |
| `--sidebar`              | `bg-sidebar`                | `oklch(0.985 0.002 260)`   | `oklch(0.14 0.007 260)`  | Fond de la barre latérale                       |

En plus des jetons standard de shadcn, `theme.css` définit des jetons de contrôle et d’interaction utilisés en interne par les composants :

- `--primary-hover` : teinte de survol plus foncée ou plus claire pour les boutons primaires pleins
- `--field-surface` : fond des champs (`oklch(1 0 0)` en clair, `oklch(1 0 0 / 3.5%)` en sombre)
- `--input-hover` : couleur de bordure au survol des champs et boutons contour
- `--control-border-strong` : bordure à contraste 3:1+ pour les cases à cocher et boutons radio
- `--control-track` : fond de piste non cochée pour les interrupteurs et sliders
- `--overlay-scrim` : voile d’arrière-plan des modales et tiroirs (`oklch(0.2 0.015 260 / 24%)` en clair, `oklch(0 0 0 / 55%)` en sombre)

### Couleurs de statut

`--success` (terminé, validé), `--warning` (demande de l’attention), `--info` (en cours) et `--destructive` (erreur, suppression) portent un sens, jamais un rôle décoratif. Chacune respecte le contraste AA dans les deux thèmes. Une nuance `-soft` plus vive (`bg-success-soft/16`) teinte les badges et alertes ; utilisez-la toujours avec une opacité, jamais comme couleur de texte. [`Button`](/docs/ui/button), [`Badge`](/docs/ui/badge) et [`Alert`](/docs/ui/alert) les acceptent via `color`, indépendamment de la forme dans `variant` (`default` plein, `secondary` doux, `outline`, `ghost`, `link`), afin que les deux se combinent librement. Associez vos états métier à une `color` :

<!-- code 2 -->

## Personnaliser la marque d’une application

Pour appliquer vos couleurs de marque ou votre rayon de bordure, surchargez les propriétés personnalisées CSS **après** `@import '@bonyad/ui/styles.css';`.

Remarquez que `theme.css` place les jetons de couleur du mode clair dans `:root:not(.dark)` plutôt que dans `:root`. Comme `:root:not(.dark)` a une spécificité supérieure à `.dark`, surchargez les couleurs claires dans `:root:not(.dark)` (et les couleurs sombres dans `.dark`) pour que vos règles claires n’écrasent jamais le mode sombre :

<!-- code 3 -->

`--success`, `--warning`, `--info` et `--destructive` se surchargent de la même façon. En mode clair, surchargez aussi la nuance `-soft` correspondante (`--success-soft` : même teinte, plus lumineuse).

Lors d’un changement de marque, conservez des valeurs `oklch(...)` et vérifiez le contraste WCAG AA (au moins `4.5:1` pour le texte sur `--primary` et pour les liens `--primary` sur `--background` et `--card`). Voir [Accessibilité](/docs/accessibility) pour les cibles exactes.

## Mode sombre

Le mode sombre est piloté par la classe `.dark` sur `<html>` (`@custom-variant dark (&:is(.dark *));`). Basculez-la avec `document.documentElement.classList.toggle('dark', isDark)` ou connectez-la à `next-themes` (que [`Toaster`](/docs/ui/sonner) lit aussi) :

<!-- code 4 -->

## Typographie et polices selon l’écriture

Bonyad gère deux piles de polices intégrées sur `:root` :

- `--ui-font-fa` : `'YekanBakh', ui-sans-serif, system-ui, ...` (YekanBakh est embarquée dans `@bonyad/ui` et ne se télécharge que lorsqu’elle est utilisée)
- `--ui-font-en` : `'Inter Variable', 'Inter', ui-sans-serif, system-ui, ..., 'YekanBakh', sans-serif` (chargez Inter vous-même si vous la préférez à la police système)

La pile active (`--ui-font-sans`) bascule automatiquement selon l’**attribut `lang`** de l’élément et son système d’écriture (`:lang(fa, ar, ur, ckb, ps, sd, ug)` reçoit `--ui-font-fa` ; tout autre `[lang]` reçoit `--ui-font-en`), et **jamais** selon `dir`. Ce choix est délibéré :

- Un îlot `<span lang="en">API Key</span>` dans une page en persan ou en arabe s’affiche automatiquement avec `--ui-font-en`.
- Un champ téléphone ou OTP `<Input dir="ltr" />` dans une page `<html lang="fa">` conserve la police d’écriture arabe au lieu de provoquer un changement de police brutal.

Pour remplacer l’une de ces deux piles dans votre application, chargez votre fichier de police et surchargez `--ui-font-fa` ou `--ui-font-en` sur `:root`. Pour un troisième système d’écriture (comme le japonais), ciblez directement `:lang(...)` :

<!-- code 5 -->

Ne surchargez **pas** directement `--font-sans` ni `--ui-font-sans` sur `:root` : `--font-sans` est résolue en ligne par le `@theme inline` de Tailwind, et `--ui-font-sans` est réaffectée par chaque règle `:lang(...)`.

L’échelle typographique suit aussi `lang` selon le système d’écriture. Les langues à écriture arabe (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) disposent d’un `text-xs` à 13px, d’interlignes plus grands (`text-sm` passe à 14/22px au lieu de 14/20px) et d’aucun espacement entre lettres, car le crénage casse les ligatures ; toutes les autres langues gardent les valeurs par défaut de Tailwind. Les mêmes classes `text-sm`, `leading-snug` et `tracking-tight` fonctionnent dans toutes les langues. Pour ajuster une taille, définissez son jeton sur `:root`, par exemple `--text-sm`.

## Rayons, ombres et mouvement tactile

`theme.css` associe directement les jetons sémantiques de rayon, d’ombre et de transition aux utilitaires Tailwind :

- **Rayons :** `--radius` (`0.875rem`), `--radius-sm` (`0.5rem`), `--radius-md` (`0.625rem`), `--radius-lg` (`0.875rem`), `--radius-xl` (`1rem`), `--radius-2xl` (`1.25rem`) et `--field-radius` (`var(--radius-md)`).
- **Ombres :**
  - `shadow-xs` → `--shadow-field` (champs, boutons contour)
  - `shadow-sm` → `--shadow-surface` (cartes et panneaux)
  - `shadow-md` → `--shadow-overlay` (popovers, menus, infobulles)
  - `shadow-lg` → `--shadow-overlay-lg` (boîtes de dialogue, alertes, tiroirs)
  - `--shadow-primary` : élévation colorée douce avec un reflet supérieur interne sur les boutons primaires
- **Mouvement :**
  - `--ease-smooth` : `cubic-bezier(0.22, 1, 0.36, 1)` (courbe de transition Tailwind par défaut, `180ms`)
  - `--ease-spring` : `cubic-bezier(0.34, 1.36, 0.64, 1)` (curseurs des interrupteurs et sliders)
  - `--ui-press-scale` : `0.97` (léger enfoncement tactile sur les boutons, bascules et liens de pagination)

Les popups flottants (`PopoverContent`, `SelectContent`, `DropdownMenuContent`, `ComboboxContent`, `HoverCardContent` et sous-menus) reçoivent automatiquement un fond en verre dépoli subtil (`backdrop-filter: blur(18px) saturate(160%)`) lorsque le navigateur le prend en charge, tout en gardant `--popover` opaque pour garantir un contraste constant. Les effets de pression tactile et de ressort se désactivent automatiquement sous `@media (prefers-reduced-motion: reduce)`.

## Écrire des styles de composants avec `tailwind-variants`

Utilisez `cn` et `tv` de `tailwind-variants` plutôt que `class-variance-authority`, `clsx`, `tailwind-merge` ou un utilitaire local `@/lib/utils` :

<!-- code 6 -->

[`Button`](/docs/ui/button) et [`Toggle`](/docs/ui/toggle) acceptent aussi la signature fonctionnelle `className={(state) => ...}` de Base UI : Bonyad résout la fonction avant de passer le résultat à `tv`.

## Mises en page RTL et LTR avec les classes logiques

N’utilisez jamais de classes physiques gauche/droite dans le code de mise en page ou de composant. Tailwind CSS v4 fournit les utilitaires logiques qui s’inversent automatiquement entre `dir="rtl"` et `dir="ltr"` :

| À éviter (physique)            | À utiliser (logique)           | Signification                                |
| ------------------------------ | ------------------------------ | -------------------------------------------- |
| `ml-*`, `mr-*`                 | `ms-*`, `me-*`                 | Marge de début / fin en ligne                |
| `pl-*`, `pr-*`                 | `ps-*`, `pe-*`                 | Rembourrage de début / fin en ligne          |
| `left-*`, `right-*`            | `start-*`, `end-*`             | Décalage de début / fin en ligne             |
| `border-l`, `border-r`         | `border-s`, `border-e`         | Bordure de début / fin en ligne              |
| `rounded-l-*`, `rounded-r-*`   | `rounded-s-*`, `rounded-e-*`   | Rayons des coins de début / fin en ligne     |
| `rounded-tl-*`, `rounded-tr-*` | `rounded-ss-*`, `rounded-se-*` | Coins début-début / début-fin                |
| `rounded-bl-*`, `rounded-br-*` | `rounded-es-*`, `rounded-ee-*` | Coins fin-début / fin-fin                    |
| `text-left`, `text-right`      | `text-start`, `text-end`       | Alignement du texte selon le sens de lecture |

### Icônes directionnelles et îlots LTR

- **Icônes directionnelles** (flèches et chevrons indiquant « suivant » ou « retour ») : appuyez-vous sur les composants Bonyad qui les retournent déjà (comme [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel) et [`Pagination`](/docs/ui/pagination)), ou ajoutez `rtl:rotate-180` sur vos propres icônes directionnelles.
- **Îlots LTR dans des pages RTL** : enveloppez les données intrinsèquement de gauche à droite (e-mails, URL, numéros de téléphone, codes de suivi et extraits de code) avec `dir="ltr"`.

<!-- code 7 -->

## Étapes suivantes

- Approfondissez `LocaleProvider`, les champs adaptés à la locale et les utilitaires persans dans [Langues et sens de lecture](/docs/persian).
- Voyez comment le thème respecte WCAG 2.2 AA pour le contraste et le mouvement dans [Accessibilité](/docs/accessibility).
- Explorez les primitives stylisées comme [Button](/docs/ui/button), [Card](/docs/ui/card) et [Badge](/docs/ui/badge).
