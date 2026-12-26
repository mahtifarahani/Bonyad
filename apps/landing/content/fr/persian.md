# Langues et sens de lecture

`@bonyad/ui` et `@bonyad/ravand` fonctionnent dans n’importe quelle langue, de droite à gauche ou de gauche à droite. **Le sens de lecture et la langue sont séparés :** `DirectionProvider` contrôle uniquement la mise en page et les touches fléchées, tandis que `LocaleProvider` gère les textes intégrés des composants, les chiffres, les calendriers et la devise.

Le principe des données reste identique dans toutes les langues : l’**affichage** est localisé pour l’utilisateur, tandis que les **données** restent prêtes pour la machine (`number`, chaînes ISO `"yyyy-MM-dd"`, `Date` et `File[]`).

L’anglais (`en-US`, LTR) s’applique par défaut lorsqu’aucun provider n’est monté. Les textes anglais et persans sont fournis d’origine, avec un soin particulier pour le persan (calendrier jalali, nombres en toutes lettres, police YekanBakh embarquée). Toute autre langue fonctionne avec le formatage `Intl` et son propre dictionnaire `strings`.

## Séparer la langue du sens de lecture

### `DirectionProvider`

Enveloppez votre application dans [`DirectionProvider`](/docs/ui/direction) depuis `@bonyad/ui/direction` et gardez sa prop `direction` synchronisée avec `<html dir>` :

<!-- code 1 -->

`DirectionProvider` définit le sens de lecture de Base UI et maintient les composants sensibles à la direction (comme [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), [`Sidebar`](/docs/ui/sidebar), [`Sheet`](/docs/ui/sheet) et [`Toaster`](/docs/ui/sonner)) alignés :

- **[`Calendar`](/docs/ui/calendar) :** adapte les touches fléchées au sens de lecture actif (`ArrowLeft` passe au jour suivant en RTL).
- **[`Carousel`](/docs/ui/carousel) :** règle le sens de défilement, les flèches clavier et l’orientation des chevrons.
- **[`Sidebar`](/docs/ui/sidebar) et [`Sheet`](/docs/ui/sheet) :** placent `Sidebar` au début en ligne (à droite en RTL, à gauche en LTR) et `Sheet` à la fin en ligne par défaut.

`DirectionProvider` ne modifie jamais les textes, les chiffres, la devise ni le calendrier. Sa prop `direction` vaut `"ltr"` par défaut.

### `LocaleProvider` et `useLocale`

Enveloppez votre application dans `LocaleProvider` depuis `@bonyad/ui/locale` pour définir la `locale` BCP 47, une `currency` ISO 4217 optionnelle et des `strings` optionnels (`Partial<UiStrings>`). Gardez `<html lang>` synchronisé avec `locale` :

<!-- code 2 -->

Pour toute autre langue, les chiffres, séparateurs, noms de mois, premier jour de la semaine et symboles monétaires proviennent d’`Intl`. Passez vos propres `strings` pour les libellés intégrés des composants (toute clé omise retombe sur l’anglais) :

<!-- code 3 -->

Imbriquez un `LocaleProvider` dans un autre lorsqu’une zone précise de la page utilise une autre langue ou une autre devise. Dans vos composants, appelez `useLocale()` pour formater les valeurs exactement comme le font les champs de Bonyad :

<!-- code 4 -->

### Dans un panneau Ravand (`RavandProvider`)

`RavandProvider` monte à la fois `DirectionProvider` et `LocaleProvider` pour vous. Il utilise par défaut `locale="en-US"` et `dir={localeDirection(locale)}` (`"ltr"`) :

<!-- code 5 -->

### Changer de langue à l’exécution

Utilisez `localeDirection(locale)` depuis `@bonyad/ui/lib/locale` pour déduire `'rtl'` ou `'ltr'` d’une balise BCP 47, puis mettez à jour ensemble `document.documentElement.lang`, `document.documentElement.dir`, `DirectionProvider` et `LocaleProvider` :

<!-- code 6 -->

Définir `lang` met à jour la pile de polices adaptée au système d’écriture et indique aux technologies d’assistance quelle voix de prononciation employer, tandis que `dir` et `DirectionProvider` inversent la mise en page et le placement des portails. Pour les valeurs intrinsèquement de gauche à droite (e-mails, numéros de téléphone, clés API, SKU) dans un écran RTL, appliquez `dir="ltr"` directement sur le champ ou l’élément texte.

### Choisir les chiffres ou le calendrier dans la balise de locale

Les extensions Unicode BCP 47 permettent de sélectionner un autre calendrier (`ca`) ou un autre système de numération (`nu`) sans changer de langue :

<!-- code 7 -->

### Textes UI intégrés (`@bonyad/ui/lib/ui-strings`)

`@bonyad/ui/lib/ui-strings` exporte `UiStrings`, `enUiStrings`, `faUiStrings`, `UiStringsContext` et `useUiStrings()`. `LocaleProvider` choisit `faUiStrings` pour les locales `fa-*`, `enUiStrings` ailleurs, puis fusionne par-dessus les surcharges `strings` que vous passez.

### Polices par système d’écriture

`theme.css` associe `--ui-font-fa` (YekanBakh) aux langues à écriture arabe (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) et `--ui-font-en` (Inter / système) à toutes les autres langues, en se basant sur `lang` et jamais sur `dir`. Pour un système d’écriture qu’aucune des deux piles ne couvre (comme le japonais), ciblez `:lang(...)` après avoir importé `@bonyad/ui/styles.css` :

<!-- code 8 -->

### Limites

- **Traductions :** seuls l’anglais et le persan sont livrés avec `@bonyad/ui` et `@bonyad/ravand`. Toute autre langue fournit ses propres `strings` (et `uiStrings` dans Ravand) ; les clés absentes retombent sur l’anglais.
- **Calendriers :** `DatePicker` et `DateRangePicker` affichent des grilles jalali (`persian`) ou grégoriennes. Les calendriers sans grille dédiée (comme hégirien ou hébreu) basculent sur le grégorien afin que le sélecteur et la date formatée restent cohérents.

## Composants adaptés à la locale

`@bonyad/ui` fournit des ajouts adaptés à la locale, écrits dans le style de shadcn et exportés au même niveau que les composants de base.

| Composant                                       | Import                         | Contrat de valeur                                   |
| ----------------------------------------------- | ------------------------------ | --------------------------------------------------- |
| `LocaleProvider` / `useLocale`                  | `@bonyad/ui/locale`            | Provider / hook                                     |
| [`DatePicker`](/docs/ui/date-picker)            | `@bonyad/ui/date-picker`       | ISO `"yyyy-MM-dd"` \| `null`                        |
| [`DateRangePicker`](/docs/ui/date-range-picker) | `@bonyad/ui/date-range-picker` | `{ from: string; to?: string }` \| `null`           |
| [`JalaliCalendar`](/docs/ui/jalali-calendar)    | `@bonyad/ui/jalali-calendar`   | `Date` (`selected` / `onSelect` standard DayPicker) |
| [`NumberInput`](/docs/ui/number-input)          | `@bonyad/ui/number-input`      | `number \| null`                                    |
| [`NumberStepper`](/docs/ui/number-stepper)      | `@bonyad/ui/number-stepper`    | `number \| null`                                    |
| [`MoneyInput`](/docs/ui/money-input)            | `@bonyad/ui/money-input`       | `number \| null`                                    |
| [`PasswordInput`](/docs/ui/password-input)      | `@bonyad/ui/password-input`    | `string` (`value` / `onChange` standard)            |
| [`FileDropzone`](/docs/ui/file-dropzone)        | `@bonyad/ui/file-dropzone`     | `File[]`                                            |

Tous les champs ajoutés suivent le même contrat :

- **Contrôlé ou non contrôlé :** `value` / `defaultValue` / `onValueChange` (sauf `PasswordInput`, qui suit le contrat `<input>` standard `value` / `defaultValue` / `onChange`).
- **Transmission des props à l’élément focalisable :** `id` (pour `FieldLabel htmlFor`), `name`, `aria-invalid`, `onBlur` et `disabled` fonctionnent comme sur un champ natif dans [`Field`](/docs/ui/field).
- **Validation pilotée par schéma :** les composants n’imposent pas de règles métier comme des bornes min/max, des tailles de fichier ou le caractère obligatoire ; gardez ces règles dans votre schéma de formulaire (par exemple Zod).

### `DatePicker` et `DateRangePicker`

Les deux sélecteurs suivent `LocaleProvider` pour le calendrier, les noms de mois, les jours de la semaine, les chiffres et le premier jour de la semaine (`۱۰ آذر ۱۴۰۵` en `fa-IR`, `Dec 1, 2026` en `en-US`, `1. Dez. 2026` en `de-DE`). Dans tous les cas, `value` et `onValueChange` manipulent des chaînes ISO indépendantes du fuseau horaire (`"2026-12-01"`) ou `null` (`{ from, to? }` pour les plages).

- `placeholder` provient par défaut des `UiStrings` actifs (`Pick a date` / `'انتخاب تاریخ'` ; `Pick a date range` / `'انتخاب بازهٔ تاریخ'`).
- `DateRangePicker` affiche deux mois côte à côte sur ordinateur, un seul sur mobile, et fixe `rangeSeparator` à `' – '` (`' تا '` en persan) par défaut.
- `calendarProps` transmet n’importe quelle prop au calendrier (comme `disabled={{ after: new Date() }}` ou `captionLayout="dropdown"`).
- Ouvrir le popover place directement le focus sur le jour sélectionné (ou aujourd’hui).

<!-- code 9 -->

### `NumberInput`, `NumberStepper` et `useNumberInput`

Construits sur `useNumberField` de [raqam](https://github.com/47vigen/raqam) et rendus avec l’`Input` de shadcn (ou `InputGroup` pour `NumberStepper`). Ils acceptent les chiffres persans (`۰–۹`), arabes (`٠–٩`) et latins (`0–9`) dans toutes les locales, affichent chiffres et séparateurs selon `LocaleProvider` (ou une surcharge `locale` propre au champ) et renvoient un `number` JavaScript (ou `null` si vide).

- `grouping` : insère les séparateurs de milliers pendant la saisie (`1,250,000` en `en-US`, `1.250.000` en `de-DE`, `۱٬۲۵۰٬۰۰۰` en `fa-IR`) tout en conservant la position du curseur.
- `decimal` : autorise une partie décimale et bascule `inputMode` de `'numeric'` à `'decimal'`.
- `min`, `max`, `step` : ArrowUp et ArrowDown ajoutent `step` (Shift : ×10) et s’arrêtent aux bornes ; les valeurs saisies hors limites sont ramenées dans l’intervalle à la perte de focus.
- `useNumberInput` est exporté pour réutiliser exactement ce comportement dans vos propres wrappers `<input>`.

<!-- code 10 -->

### `MoneyInput`

Enveloppe `useNumberInput` dans [`InputGroup`](/docs/ui/input-group) avec `grouping` activé et un addon d’unité monétaire en fin de ligne.

- `unit` prend par défaut le symbole de la `currency` de `LocaleProvider` (par exemple `€` pour `EUR`, `$` pour `USD`), `'تومان'` en persan lorsqu’aucune `currency` n’est définie, ou rien si aucun des deux n’est fourni. Passez `unit` pour afficher un libellé personnalisé ou un `React.ReactNode`.
- Les devises comportant des centimes activent automatiquement `decimal` (`decimal={false}` le désactive).

<!-- code 11 -->

### `PasswordInput`

Un [`InputGroup`](/docs/ui/input-group) combinant un `<input>` mot de passe en `dir="ltr"` et un bouton afficher/masquer en fin de ligne muni de `aria-pressed`.

- `toggleLabel` remplace le libellé accessible du bouton (par défaut `UiStrings['Show password']`).
- Accepte les props `<input>` standard (`value`, `defaultValue`, `onChange`, `autoComplete`).

### `FileDropzone`

Une zone de dépôt par glisser-déposer et la liste des fichiers choisis, bâties avec [`Empty`](/docs/ui/empty) et [`Item`](/docs/ui/item). Le champ fichier natif reste masqué (`tabIndex={-1}`, `aria-hidden`), tandis que `id` se rattache au bouton déclencheur accessible au clavier.

- `value` / `defaultValue` / `onValueChange` : `File[]`
- `accept`, `multiple` (`false` par défaut), `disabled`
- Les libellés par défaut (`title`, `description`, `buttonLabel`, `removeLabel`) viennent des `UiStrings` de `LocaleProvider`, et les tailles de fichier sont formatées via `Intl.NumberFormat` dans la locale active (`12 kB` en `en-US`, `۱۲ کیلوبایت` en `fa-IR`).

## Utilitaires de formatage de locale (`@bonyad/ui/lib/locale`)

Dans les composants React, préférez `useLocale()` depuis `@bonyad/ui/locale`. En dehors de React (graphiques, serveur, tests), importez depuis `@bonyad/ui/lib/locale` :

| Fonction           | Signature                                                                         | Exemple de sortie                                                                   |
| ------------------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `createFormatters` | `(locale: string, opts?: { currency?: string }) => Formatters`                    | `createFormatters('de-DE', { currency: 'EUR' }).formatMoney(1250)` → `'1.250,00 €'` |
| `localeDirection`  | `(locale: string) => 'ltr' \| 'rtl'`                                              | `localeDirection('ar-EG')` → `'rtl'`, `localeDirection('de-DE')` → `'ltr'`          |
| `resolveLocale`    | `(locale: string) => { dateLocale, language, region, calendar, numberingSystem }` | `resolveLocale('fa-IR').calendar` → `'persian'`                                     |
| `moneyUnit`        | `(locale: string, currency?: string) => string \| undefined`                      | `moneyUnit('de-DE', 'EUR')` → `'€'`, `moneyUnit('fa-IR')` → `'تومان'`               |
| `toLatinDigits`    | `(value: string) => string`                                                       | `toLatinDigits('۰۹۱۲-٣٤٥')` → `'0912-345'`                                          |
| `isISODate`        | `(value: string) => boolean`                                                      | `isISODate('2026-12-01')` → `true`                                                  |
| `toISODate`        | `(date: Date) => string`                                                          | `toISODate(new Date(2026, 11, 1))` → `'2026-12-01'`                                 |
| `parseISODate`     | `(value: string) => Date`                                                         | `parseISODate('2026-12-01')` → `new Date(2026, 11, 1)`                              |

> **Pourquoi `parseISODate` / `toISODate` comptent :** en JavaScript, `new Date('2026-12-01')` interprète une date sans heure comme minuit UTC, ce qui peut la décaler d’un jour en arrière dans les fuseaux UTC négatifs. `formatDate`, `DatePicker`, `DateRangePicker`, `parseISODate` et `toISODate` lisent toujours `yyyy-MM-dd` en heure locale afin qu’une date sélectionnée ne dérive jamais.

## Prise en charge du persan

Le persan bénéficie de textes intégrés (`faUiStrings` et `faRavandStrings`), de la police embarquée YekanBakh, de grilles jalali et d’utilitaires dédiés.

### `JalaliCalendar`

Enveloppe [`Calendar`](/docs/ui/calendar) avec `@daypicker/persian` : noms de mois et de jours en persan, chiffres persans (`numerals="arabext"`), semaines commençant le samedi et `dir="rtl"` par défaut. Toutes les props de `react-day-picker` fonctionnent, et les dates en entrée comme en sortie sont des instances JavaScript `Date` standard.

<!-- code 12 -->

### Utilitaires dédiés au persan (`@bonyad/ui/lib/persian`)

`@bonyad/ui/lib/persian` reste disponible pour les applications uniquement persanes et les fonctions propres au persan (formatage toujours en `fa-IR`, plus `numberToWords` et `parseJalaliDate`) :

| Fonction          | Signature                                                                           | Exemple de sortie                                       |
| ----------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `toPersianDigits` | `(value: string \| number) => string`                                               | `toPersianDigits('ORD-1405')` → `'ORD-۱۴۰۵'`            |
| `formatNumber`    | `(value: number, options?: Intl.NumberFormatOptions) => string`                     | `formatNumber(1250000)` → `'۱٬۲۵۰٬۰۰۰'`                 |
| `formatMoney`     | `(value: number, opts?: { unit?: string }) => string`                               | `formatMoney(1250000)` → `'۱٬۲۵۰٬۰۰۰ تومان'`            |
| `numberToWords`   | `(value: number) => string`                                                         | `numberToWords(1250)` → `'هزار و دویست و پنجاه'`        |
| `formatDate`      | `(value: Date \| string \| number, options?: Intl.DateTimeFormatOptions) => string` | `formatDate('2026-12-01')` → `'۱۰ آذر ۱۴۰۵'`            |
| `parseJalaliDate` | `(value: string) => Date \| null`                                                   | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` → `Date` (`2026-12-01`) |
| `formatRelative`  | `(value: Date \| string \| number, now?: Date \| number) => string`                 | `formatRelative(threeHoursAgo)` → `'۳ ساعت پیش'`        |

`toLatinDigits`, `isISODate`, `toISODate` et `parseISODate` sont aussi réexportés depuis `@bonyad/ui/lib/persian`.

## Mises en page mobiles et surcharges locales de libellés

Utilisez `useIsMobile` pour un comportement qui doit changer sous 768 pixels CSS. Il retourne `false` au premier rendu, puis lit la largeur de la fenêtre dans un effet. Pour la mise en page elle-même, utilisez du CSS responsive afin de garder un premier affichage stable.

Imbriquez un `LocaleProvider` avec `strings` pour surcharger les libellés intégrés dans un seul composant ou sous-arbre sans toucher à la locale englobante :

<!-- code 13 -->

## Étapes suivantes

- Découvrez les piles de polices par système d’écriture et les classes logiques dans [Style et thème](/docs/styling).
- Consultez les règles de navigation clavier RTL/LTR et de lecteur d’écran dans [Accessibilité](/docs/accessibility).
- Explorez la documentation des composants [Date Picker](/docs/ui/date-picker), [Money Input](/docs/ui/money-input) et [File Dropzone](/docs/ui/file-dropzone).
