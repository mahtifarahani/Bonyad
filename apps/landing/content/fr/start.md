# Démarrer

Construisez un formulaire de commande avec des champs partagés, une validation, un sélecteur de date adapté à la locale et un bouton de changement de langue. Une fois l’écran fonctionnel, ajoutez `@bonyad/ravand` pour bâtir un [panneau d’administration complet avec Ravand](/docs/panel).

Vous avez déjà une application React ? [Installez les paquets](#2-install-bonyad-ui-and-tailwind-css-v4) et conservez votre projet actuel. Si votre équipe utilise déjà Bonyad, passez directement à l’[exemple de formulaire](#6-build-your-first-form) ou [rejoignez un déploiement existant](/docs/adoption).

## Quels paquets installer ?

Deux paquets vont dans votre application et deux autres sont des outils de développement pour ceux qui écrivent le code (les quatre partagent le même numéro de version) :

- **Construire un site ou une application :** commencez par `@bonyad/ui`. Si vous codez avec un assistant IA (Claude Code, Cursor, Codex, ...), ajoutez aussi `@bonyad/ui-mcp` à sa configuration MCP. Votre application tourne sans lui, et installer un paquet MCP ne fait rien tant qu’il n’est pas configuré.
- **Construire un panneau d’administration :** ajoutez `@bonyad/ravand` au-dessus de `@bonyad/ui` (il complète `@bonyad/ui` avec les routes, tableaux, formulaires, mises en page et boîtes de dialogue) ainsi que `@bonyad/ravand-mcp` (CLI et serveur MCP). Un panneau s’appuie sur les deux paquets : configurez donc **les deux** serveurs `@bonyad/ui-mcp` et `@bonyad/ravand-mcp` pour votre assistant IA (`@bonyad/ravand-mcp` ne contient pas les composants UI). Voir [Construire un panneau d’administration](/docs/panel) et [Agents, serveurs MCP, CLI et Sketch](/docs/agents).

## Prérequis

- **Node.js** 24 (recommandé pour la configuration Vite ci-dessous)
- **React** 19 (`react` et `react-dom` `^19.0.0`)
- **Tailwind CSS** v4 (`tailwindcss` `^4.3.0`)

## 1. Créer une application Vite React TypeScript

Si vous n’avez pas encore de projet, générez-en un avec Vite :

<!-- code 1 -->

Vous pouvez aussi utiliser `npm` ou `yarn` si vous préférez ; remplacez simplement le gestionnaire de paquets dans les commandes ci-dessous.

## 2. Installer `@bonyad/ui` et Tailwind CSS v4

Installez `@bonyad/ui`, sa bibliothèque d’icônes (`@tabler/icons-react`), `tailwind-variants` pour la fusion de classes et les variantes dans votre code, ainsi que le plugin Vite pour Tailwind v4 :

<!-- code 2 -->

Si vous codez avec un assistant IA, ajoutez également `@bonyad/ui-mcp` à sa configuration MCP :

<!-- code 3 -->

## 3. Activer le plugin Vite de Tailwind

Enregistrez `tailwindcss()` aux côtés de `react()` dans `vite.config.ts` :

<!-- code 4 -->

## 4. Importer la feuille de style

Remplacez le contenu de `src/index.css` par un seul import :

<!-- code 5 -->

Vérifiez que `src/main.tsx` importe bien `./index.css`.

`@bonyad/ui/styles.css` est la seule feuille de style dont votre application a besoin. Elle inclut déjà :

- `@import "tailwindcss"`, `tw-animate-css` et les utilitaires Tailwind de shadcn
- `@source '../'` afin que Tailwind analyse automatiquement les composants de `@bonyad/ui` dans `node_modules`
- Les jetons de thème OKLCH clair et sombre, les rayons, les ombres d’élévation et les jetons d’animation
- La police variable `YekanBakh` embarquée (`100` à `900`)
- Les finitions tactiles des surfaces et le curseur pointeur par défaut sur les contrôles interactifs

N’ajoutez **pas** `@import "tailwindcss";` ni de directive `@source` pour `@bonyad/ui` : cela duplique la sortie de Tailwind et casse l’ordre de la cascade CSS.

## 5. Configurer la langue, le sens de lecture et les providers racine

Bonyad fonctionne dans n’importe quelle langue, RTL ou LTR. Le sens de lecture (`<html dir>` et `DirectionProvider`) et la langue (`<html lang>` et `LocaleProvider`) se règlent séparément. Sans provider, les composants utilisent l’anglais (`en-US`) de gauche à droite.

Mettez à jour `index.html` :

<!-- code 6 -->

Pour une application persane en RTL, utilisez plutôt `<html lang="fa" dir="rtl">`.

Enveloppez ensuite votre application dans [`DirectionProvider`](/docs/ui/direction), `LocaleProvider`, [`TooltipProvider`](/docs/ui/tooltip) et [`Toaster`](/docs/ui/sonner) dans `src/main.tsx` :

<!-- code 7 -->

`DirectionProvider` définit le sens de lecture de Base UI et synchronise les composants sensibles à la direction, comme [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), [`Sidebar`](/docs/ui/sidebar), [`Sheet`](/docs/ui/sheet) et [`Toaster`](/docs/ui/sonner). `LocaleProvider` règle séparément les libellés intégrés, les chiffres, le calendrier et la devise (voir [Langues et sens de lecture](/docs/persian) pour le persan, l’allemand et d’autres langues).

> Si vous construisez un panneau d’administration avec `@bonyad/ravand`, `RavandProvider` monte automatiquement `DirectionProvider`, `LocaleProvider`, `TooltipProvider` et `Toaster`. Voir [Construire un panneau d’administration](/docs/panel).

## 6. Construire votre premier formulaire

Remplacez `src/App.tsx` par l’exemple ci-dessous. Il illustre :

- Le changement dynamique de langue, de direction RTL/LTR (via `localeDirection`) et de mode clair/sombre, synchronisé avec `<html>`, `DirectionProvider` et `LocaleProvider`
- Des champs de formulaire accessibles avec [`Field`](/docs/ui/field), `FieldLabel`, `FieldDescription` et `FieldError`
- Un champ e-mail en LTR dans une page RTL (`dir="ltr"`)
- Un [`MoneyInput`](/docs/ui/money-input) adapté à la locale (accepte les chiffres persans, arabes et latins, renvoie `number | null`)
- Un [`DatePicker`](/docs/ui/date-picker) adapté à la locale (grégorien en `en-US`, jalali en `fa-IR`, renvoie toujours une chaîne ISO `"yyyy-MM-dd"`)
- Les classes logiques Tailwind (`ms-auto`, `text-start`) et les jetons sémantiques du thème

<!-- code 8 -->

Lancez `pnpm dev`, ouvrez l’URL locale et essayez de saisir des chiffres persans (`۲۵۰۰۰۰۰`) dans le champ montant, de choisir une date jalali au clavier et de basculer entre RTL/LTR et mode clair/sombre.

## Conventions essentielles

Si vous connaissez déjà shadcn/ui, presque tout s’applique directement. Gardez ces cinq conventions en tête :

### 1. Un sous-chemin d’import par composant

Il n’existe pas d’export racine `@bonyad/ui`. Importez chaque composant depuis son propre sous-chemin :

<!-- code 9 -->

| shadcn/ui                           | `@bonyad/ui`                  |
| ----------------------------------- | ----------------------------- |
| `@/components/ui/<name>`            | `@bonyad/ui/<name>`           |
| `@/hooks/use-mobile`                | `@bonyad/ui/hooks/use-mobile` |
| `cn` de `@/lib/utils`               | `cn` de `tailwind-variants`   |
| `cva` de `class-variance-authority` | `tv` de `tailwind-variants`   |

### 2. La prop `render` de Base UI au lieu de `asChild`

`@bonyad/ui` repose sur les primitives de Base UI, pas sur Radix UI. Il n’y a pas de prop `asChild`. Composez les déclencheurs et les éléments polymorphes avec la prop `render` :

<!-- code 10 -->

Passez toujours `nativeButton={false}` lorsque `render` remplace un [`Button`](/docs/ui/button) par un autre élément (`a`, `span` ou un `Link` de routeur) afin que Base UI préserve la sémantique clavier et ARIA.

### 3. Icônes Tabler avec `data-icon`

Utilisez `@tabler/icons-react`. Dans les boutons et les badges, marquez les icônes de début ou de fin avec `data-icon="inline-start"` ou `data-icon="inline-end"` pour ajuster l’espacement automatiquement en RTL comme en LTR :

<!-- code 11 -->

### 4. Uniquement des classes CSS logiques

Écrivez `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`, `rounded-e-*` et `text-start` au lieu des classes physiques comme `ml-`, `right-` ou `text-left`. Voir [Style et thème](/docs/styling) pour la table complète.

### 5. Personnaliser un seul composant en local

Ne modifiez jamais les fichiers dans `node_modules/@bonyad/ui`. Si une application a besoin d’un balisage spécifique pour un composant, copiez-le dans votre projet avec la CLI shadcn et le fichier de préréglage de Bonyad (`@bonyad/ui/configs/components.json`, qui utilise le style `base-vega`, `rtl: true` et les icônes `tabler`) :

<!-- code 12 -->

Modifiez ensuite votre copie locale tout en continuant d’importer tous les autres composants depuis `@bonyad/ui/<name>`.

## Pièges courants

- **Importer directement depuis `@bonyad/ui` :** `@bonyad/ui` n’a pas d’entrée racine. Importez toujours `@bonyad/ui/<name>` (par exemple `@bonyad/ui/button`).
- **Importer `tailwindcss` deux fois :** `@bonyad/ui/styles.css` contient déjà `@import "tailwindcss"`. Supprimez tout `@import "tailwindcss"` en double pour éviter de casser l’ordre des utilitaires et les surcharges de thème.
- **Décalage entre `dir` et `DirectionProvider`, ou absence de `LocaleProvider` :** la prop `direction` de `DirectionProvider` vaut `"ltr"` par défaut et ne contrôle que la mise en page et les touches fléchées. Si `<html dir="rtl">` est défini sans `<DirectionProvider direction="rtl">`, les menus, panneaux latéraux, barres latérales et calendriers s’ouvrent du mauvais côté. Pour basculer les textes intégrés, les chiffres, la devise et le calendrier en persan ou dans une autre langue, montez `LocaleProvider` à côté.
- **Utiliser `asChild` :** Base UI ignore ou rejette `asChild`. Utilisez `render={<... />}` à la place.
- **Utiliser `lucide-react`, `cva`, `clsx` ou `tailwind-merge` :** utilisez plutôt `@tabler/icons-react` et `cn` / `tv` de `tailwind-variants`.
- **Utiliser des codes hexadécimaux ou des couleurs de palette brutes (`text-emerald-600`) :** représentez un statut avec la prop `color` d’un [`Badge`](/docs/ui/badge) (`success`, `warning`, `info`, `destructive`) et employez des jetons sémantiques comme `bg-card` et `text-muted-foreground`.

## Étapes suivantes

- Découvrez les jetons, polices, mode sombre et utilitaires logiques dans [Style et thème](/docs/styling).
- Explorez la configuration de langue, les champs date/nombre/montant adaptés à la locale et les utilitaires persans dans [Langues et sens de lecture](/docs/persian).
- Consultez les pratiques WCAG 2.2 AA et les comportements clavier dans [Accessibilité](/docs/accessibility).
- Vous construisez un panneau d’administration complet ? Passez à [Construire un panneau d’administration](/docs/panel).
- Parcourez la référence des composants en commençant par [Button](/docs/ui/button), [Field](/docs/ui/field) et [Date Picker](/docs/ui/date-picker).
