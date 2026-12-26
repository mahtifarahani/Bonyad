# Formulaires et boîtes de dialogue

`@bonyad/ravand/form` relie chaque champ de `@bonyad/ui` à TanStack Form (`useAppForm`), et `@bonyad/ravand/dialog` fournit des modales impératives, des confirmations et des boîtes de dialogue de formulaire responsives.

Pages et formulaires restent strictement séparés : écrivez un composant de formulaire une seule fois, puis affichez-le soit dans une route avec [`PageLayout`](/docs/panel), soit dans un `FormDialog`.

## Définir le schéma et les valeurs par défaut

Regroupez dans `schemas.ts` le schéma de validation Zod, le type des valeurs du formulaire, les valeurs initiales vides et la fonction de conversion serveur vers formulaire :

<!-- code 1 -->

Remarquez que `MoneyInput` et `NumberInput` stockent `number | undefined` (`undefined` lorsqu’ils sont vides), ce qui permet au formulaire d’accepter des champs numériques vides avant la validation tandis que `orderFormSchema.parse(value)` produit des nombres strictement typés à la soumission.

## Construire un composant de formulaire réutilisable

Utilisez `useAppForm`, `<Form form={form}>`, `<form.AppField>`, `<FormActions>` et `<form.SubmitButton />` depuis `@bonyad/ravand/form`. Ne câblez jamais manuellement les champs `@bonyad/ui` sur TanStack Form.

<!-- code 2 -->

Fonctionnement de l’ensemble :

- **Indicateurs de champ requis** : les champs inspectent le schéma Zod (`validators.onChange`, sinon `onSubmit`) et marquent automatiquement les libellés obligatoires (passez `required` explicitement pour forcer, par exemple sur une `Checkbox` obligatoire).
- **Affichage de la validation** : les erreurs s’affichent dès qu’un champ a été modifié ou quitté, ou lors de la soumission du formulaire.
- **Modifications non enregistrées** : `useLeaveGuard(form)` ouvre un `AlertDialog` de confirmation lors d’une navigation du routeur et déclenche l’avertissement `beforeunload` du navigateur tant que le formulaire est modifié (inactif pendant la soumission et après un enregistrement réussi).
- **Champs dépendants** : utilisez les `listeners` de TanStack Form pour vider les valeurs dépendantes et `form.Subscribe` pour afficher des champs sous condition.
- **Bouton de soumission** : `form.SubmitButton` affiche un indicateur de chargement et `aria-busy` pendant l’envoi et reste lié à son `<Form>` par identifiant de formulaire, même lorsque `FormActions` le rend dans le pied d’une boîte de dialogue via un portail.

## Champs de formulaire disponibles

Chaque champ rend le balisage `Field` de shadcn (`FieldLabel`, contrôle, `FieldDescription`, `FieldError`), accepte `label`, `description` et `required`, et transmet les autres props à son composant `@bonyad/ui` :

| Champ                   | Composant `@bonyad/ui`         | Valeur stockée                        | Props supplémentaires notables                                  |
| ----------------------- | ------------------------------ | ------------------------------------- | --------------------------------------------------------------- |
| `field.Input`           | `@bonyad/ui/input`             | `string`                              | Toutes les props de `Input`                                     |
| `field.Textarea`        | `@bonyad/ui/textarea`          | `string`                              | Toutes les props de `Textarea`                                  |
| `field.PasswordInput`   | `@bonyad/ui/password-input`    | `string`                              | Toutes les props de `PasswordInput`                             |
| `field.NumberInput`     | `@bonyad/ui/number-input`      | `number \| undefined`                 | `grouping`, `decimal`, `min`, `max`, `step`                     |
| `field.MoneyInput`      | `@bonyad/ui/money-input`       | `number \| undefined`                 | `currency`, `unit`, `min`, `max`, `step`                        |
| `field.Select`          | `@bonyad/ui/select`            | `string \| undefined`                 | `options`, `placeholder`, `disabled`                            |
| `field.NativeSelect`    | `@bonyad/ui/native-select`     | `string \| undefined`                 | `options`, `placeholder`                                        |
| `field.Combobox`        | `@bonyad/ui/combobox`          | `string \| string[] \| undefined`     | `options`, `multiple`, `placeholder`, `disabled`                |
| `field.AsyncCombobox`   | `@bonyad/ui/combobox`          | `string \| undefined`                 | `query`, `getLabel`, `getValue`, `initialLabel`                 |
| `field.Checkbox`        | `@bonyad/ui/checkbox`          | `boolean`                             | Passez `required` pour les cases de consentement                |
| `field.RadioGroup`      | `@bonyad/ui/radio-group`       | `string \| undefined`                 | `options`, `disabled`, `orientation`                            |
| `field.Switch`          | `@bonyad/ui/switch`            | `boolean`                             | Toutes les props de `Switch`                                    |
| `field.Slider`          | `@bonyad/ui/slider`            | `number`                              | `min`, `max`, `step`, `disabled`, `format`                      |
| `field.DatePicker`      | `@bonyad/ui/date-picker`       | `string` (ISO `"yyyy-MM-dd"` ou `''`) | Calendrier de la locale (jalali en `fa-IR`, grégorien ailleurs) |
| `field.DateRangePicker` | `@bonyad/ui/date-range-picker` | `{ from, to? } \| undefined`          | Plage selon la locale (jalali en `fa-IR`, grégorien ailleurs)   |
| `field.InputOTP`        | `@bonyad/ui/input-otp`         | `string` (chiffres latins)            | `length`, `disabled`                                            |
| `field.FileDropzone`    | `@bonyad/ui/file-dropzone`     | `File[]`                              | `dropTitle`, `accept`, `multiple`                               |

Pour `Select`, `NativeSelect`, `Combobox` et `RadioGroup`, `options` est un `Record<string, string>` qui associe valeurs et libellés.

### Options recherchées côté serveur (`AsyncCombobox`)

Utilisez `field.AsyncCombobox` lorsque les choix proviennent d’un endpoint de recherche. Un debounce de 300 ms est appliqué à la saisie et les résultats précédents restent affichés pendant le chargement :

<!-- code 3 -->

Passez `initialLabel` dans les formulaires d’édition pour que l’identifiant existant affiche son libellé avant toute saisie. Consultez la [référence des champs de formulaire](/docs/ravand/fields) pour toutes les props.

## Champs tableau et sous-formulaires découpés

Découpez les sections répétables avec `withForm` et le `mode="array"` de TanStack Form :

<!-- code 4 -->

## Erreurs serveur et retour de mutation

N’entourez pas `save.mutateAsync(...)` d’un bloc `try/catch` et n’appelez pas `toast.success` dans `onSubmit` :

1. En cas de succès, `createQueryClient` lit `meta.successMessage` et `meta.invalidates` de la mutation pour afficher le toast et rafraîchir les requêtes.
2. En cas d’échec, `<Form>` intercepte la promesse rejetée, appelle `markErrorHandled(error)` (ce qui évite un second toast de `createQueryClient`) et transmet l’erreur à votre `ErrorsAdapter` :
   - Si `errors.toFieldErrors(error)` renvoie une table de correspondance (par exemple `{ 'items[0].qty': 'موجودی کافی نیست' }`), chaque message s’affiche directement sur le champ concerné et disparaît dès sa modification.
   - Sinon, `errors.toMessage(error)` s’affiche dans une `Alert` destructive en haut du formulaire.

## Champs de formulaire personnalisés

Créez des champs propres à votre projet avec `useFieldProps()` et `@bonyad/ui/field`, puis enregistrez-les une fois via `ravandForm.extendForm` :

<!-- code 5 -->

<!-- code 6 -->

## Réutiliser un formulaire sur une page et dans une boîte de dialogue

Comme `OrderForm` ne rend que le formulaire lui-même, une page de route l’enveloppe dans `PageLayout` tandis qu’une modale enveloppe exactement le même composant dans `FormDialog` :

<!-- code 7 -->

<!-- code 8 -->

Ouvrez-la depuis n’importe quel bouton ou gestionnaire d’événement avec `showModal` :

<!-- code 9 -->

`FormDialog` rend un `@bonyad/ui/dialog` sur ordinateur et un `@bonyad/ui/drawer` sur mobile. Il ajoute automatiquement un bouton d’annulation dans le pied et y transfère `<FormActions>` via un portail : omettez donc `onCancel` lorsque le formulaire s’affiche dans un `FormDialog`. Chaque appel à `showModal` monte une instance neuve du formulaire une fois l’animation de fermeture précédente terminée.

Consultez la [recette de formulaire](/docs/recipes/form) pour voir les fichiers complets de la page et de la boîte de dialogue.

## Confirmations et modales personnalisées

### `ConfirmButton`

Utilisez `ConfirmButton` lorsqu’un bouton doit demander confirmation avant d’exécuter une action asynchrone. Il affiche un `AlertDialog` shadcn, empêche la fermeture pendant l’exécution de `onConfirm`, affiche un indicateur de chargement, présente les erreurs dans la boîte de dialogue (en les marquant traitées pour que `createQueryClient` ne les affiche pas deux fois) et se ferme en cas de succès :

<!-- code 10 -->

Passez `details` pour afficher du contenu complémentaire (comme la liste des éléments sélectionnés lors d’une suppression en masse) sous la description.

### `showConfirm`

Pour poser une question oui/non depuis du code impératif (comme une garde de navigation ou un gestionnaire personnalisé), appelez `showConfirm(...)` avec await :

<!-- code 11 -->

### Modales personnalisées avec `modalDialogProps`

Pour tout `Dialog`, `AlertDialog`, `Sheet` ou `Drawer` shadcn personnalisé ouvert via `showModal(Modal, props)`, appliquez `modalDialogProps(useModal())` sur le composant. Il connecte `open`, `onOpenChange` (`modal.hide()`) et `onOpenChangeComplete` (`modal.remove()`) :

<!-- code 12 -->

Appelez `modal.resolve(value)` avant `modal.hide()` lorsque l’appelant attend une valeur de retour de `await showModal(MyModal, props)`. Consultez la [référence Form](/docs/ravand/form) et la [référence Dialog](/docs/ravand/dialog) pour toutes les signatures.
