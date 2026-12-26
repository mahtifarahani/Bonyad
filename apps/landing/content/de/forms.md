# Formulare und Dialoge

`@bonyad/ravand/form` bindet jedes Eingabeelement aus `@bonyad/ui` an TanStack Form (`useAppForm`), und `@bonyad/ravand/dialog` liefert imperative Modals, Bestätigungsdialoge und responsive Formular-Dialoge.

Seiten und Formulare bleiben strikt getrennt: Schreibe eine Formularkomponente genau einmal und rendere sie wahlweise in einer [`PageLayout`](/docs/panel)-Route oder in einem `FormDialog`.

## Schema und Standardwerte definieren

Halte das Zod-Validierungsschema, den Wertetyp des Formulars, leere Standardwerte und den Server-zu-Formular-Mapper gemeinsam in `schemas.ts`:

<!-- code 1 -->

Beachte, dass `MoneyInput` und `NumberInput` den Typ `number | undefined` speichern (`undefined`, wenn leer). So erlaubt der Formular-State leere Zahlenfelder vor der Validierung, während `orderFormSchema.parse(value)` beim Absenden strikt typisierte Zahlen liefert.

## Eine wiederverwendbare Formularkomponente bauen

Verwende `useAppForm`, `<Form form={form}>`, `<form.AppField>`, `<FormActions>` und `<form.SubmitButton />` aus `@bonyad/ravand/form`. Verdrahte `@bonyad/ui`-Eingaben niemals von Hand mit TanStack Form.

<!-- code 2 -->

Wie die Teile zusammenspielen:

- **Pflichtfeld-Markierungen**: Felder lesen das Zod-Schema aus (`validators.onChange`, sonst `onSubmit`) und markieren Pflichtfeld-Labels automatisch (übergib `required` explizit zum Überschreiben, zum Beispiel bei einer Pflicht-`Checkbox`).
- **Validierungsanzeige**: Fehler erscheinen, nachdem ein Feld berührt oder das Formular abgeschickt wurde.
- **Ungespeicherte Änderungen**: `useLeaveGuard(form)` öffnet bei Router-Navigationen einen Bestätigungs-`AlertDialog` und aktiviert die `beforeunload`-Abfrage des Browsers, solange das Formular geändert ist (inaktiv während und nach einem erfolgreichen Absenden).
- **Abhängige Felder**: Nutze `listeners` von TanStack Form, um abhängige Werte zurückzusetzen, und `form.Subscribe`, um Felder bedingt anzuzeigen.
- **Absende-Button**: `form.SubmitButton` zeigt während des Absendens einen Spinner samt `aria-busy` und bleibt per Formular-ID mit seinem umschließenden `<Form>` verbunden, selbst wenn `FormActions` ihn per Portal in den Footer eines Dialogs setzt.

## Verfügbare Formularfelder

Jedes Feld rendert shadcns `Field`-Markup (`FieldLabel`, Steuerelement, `FieldDescription`, `FieldError`), akzeptiert `label`, `description` und `required` und reicht alle übrigen Props an seine `@bonyad/ui`-Komponente weiter:

| Feld                    | `@bonyad/ui`-Komponente        | Gespeicherter Wert                      | Wichtige zusätzliche Props                               |
| ----------------------- | ------------------------------ | --------------------------------------- | -------------------------------------------------------- |
| `field.Input`           | `@bonyad/ui/input`             | `string`                                | Alle `Input`-Props                                       |
| `field.Textarea`        | `@bonyad/ui/textarea`          | `string`                                | Alle `Textarea`-Props                                    |
| `field.PasswordInput`   | `@bonyad/ui/password-input`    | `string`                                | Alle `PasswordInput`-Props                               |
| `field.NumberInput`     | `@bonyad/ui/number-input`      | `number \| undefined`                   | `grouping`, `decimal`, `min`, `max`, `step`              |
| `field.MoneyInput`      | `@bonyad/ui/money-input`       | `number \| undefined`                   | `unit`, `min`, `max`, `step`                             |
| `field.Select`          | `@bonyad/ui/select`            | `string \| undefined`                   | `options`, `placeholder`, `disabled`                     |
| `field.NativeSelect`    | `@bonyad/ui/native-select`     | `string \| undefined`                   | `options`, `placeholder`                                 |
| `field.Combobox`        | `@bonyad/ui/combobox`          | `string \| string[] \| undefined`       | `options`, `multiple`, `placeholder`, `disabled`         |
| `field.AsyncCombobox`   | `@bonyad/ui/combobox`          | `string \| undefined`                   | `query`, `getLabel`, `getValue`, `initialLabel`          |
| `field.Checkbox`        | `@bonyad/ui/checkbox`          | `boolean`                               | `required` für Einwilligungs-Checkboxen übergeben        |
| `field.RadioGroup`      | `@bonyad/ui/radio-group`       | `string \| undefined`                   | `options`, `disabled`, `orientation`                     |
| `field.Switch`          | `@bonyad/ui/switch`            | `boolean`                               | Alle `Switch`-Props                                      |
| `field.Slider`          | `@bonyad/ui/slider`            | `number`                                | `min`, `max`, `step`, `disabled`, `format`               |
| `field.DatePicker`      | `@bonyad/ui/date-picker`       | `string` (ISO `"yyyy-MM-dd"` oder `''`) | Locale-Kalender (Jalali in `fa-IR`, sonst gregorianisch) |
| `field.DateRangePicker` | `@bonyad/ui/date-range-picker` | `{ from, to? } \| undefined`            | Locale-Zeitraum (Jalali in `fa-IR`, sonst gregorianisch) |
| `field.InputOTP`        | `@bonyad/ui/input-otp`         | `string` (lateinische Ziffern)          | `length`, `disabled`                                     |
| `field.FileDropzone`    | `@bonyad/ui/file-dropzone`     | `File[]`                                | `dropTitle`, `accept`, `multiple`                        |

Bei `Select`, `NativeSelect`, `Combobox` und `RadioGroup` ist `options` ein `Record<string, string>`, das Werte auf Labels abbildet.

### Serverseitig durchsuchte Optionen (`AsyncCombobox`)

Nutze `field.AsyncCombobox`, wenn Optionen aus einem Such-Endpunkt kommen. Eingaben werden mit 300 ms Debounce verzögert, und vorherige Optionen bleiben beim Nachladen sichtbar:

<!-- code 3 -->

Übergib in Bearbeitungsformularen `initialLabel`, damit die vorhandene ID ihr Label anzeigt, bevor Nutzende eine Suche eintippen. Alle Props stehen in der [Formularfeld-Referenz](/docs/ravand/fields).

## Array-Felder und aufgeteilte Unterformulare

Lagere wiederkehrende Abschnitte mit `withForm` und TanStack Forms `mode="array"` aus:

<!-- code 4 -->

## Serverfehler und Mutations-Feedback

Umschließe `save.mutateAsync(...)` nicht mit `try/catch` und rufe in `onSubmit` kein `toast.success` auf:

1. Bei Erfolg liest `createQueryClient` die Angaben `meta.successMessage` und `meta.invalidates` der Mutation aus, um den Toast anzuzeigen und Queries zu aktualisieren.
2. Bei einem Fehler fängt `<Form>` das abgelehnte Promise ab, ruft `markErrorHandled(error)` auf (das verhindert einen doppelten Toast aus `createQueryClient`) und gibt den Fehler an deinen `ErrorsAdapter` weiter:
   - Gibt `errors.toFieldErrors(error)` eine Map zurück (zum Beispiel `{ 'items[0].qty': 'موجودی کافی نیست' }`), landet jede Meldung direkt am passenden Feld und verschwindet beim Bearbeiten.
   - Andernfalls erscheint `errors.toMessage(error)` in einem destruktiven `Alert` oben im Formular.

## Eigene Formularfelder

Baue projektspezifische Felder mit `useFieldProps()` und `@bonyad/ui/field` und registriere sie einmalig über `ravandForm.extendForm`:

<!-- code 5 -->

<!-- code 6 -->

## Ein Formular auf einer Seite und im Dialog wiederverwenden

Da `OrderForm` ausschließlich das Formular selbst rendert, bettet eine Route-Seite es in `PageLayout` ein, ein Modal dagegen in `FormDialog`:

<!-- code 7 -->

<!-- code 8 -->

Öffne es aus jedem beliebigen Button oder Event-Handler mit `showModal`:

<!-- code 9 -->

`FormDialog` rendert auf dem Desktop ein `@bonyad/ui/dialog` und mobil ein `@bonyad/ui/drawer`. Er fügt automatisch einen Abbrechen-Button im Footer hinzu und setzt `<FormActions>` per Portal in diesen Footer – lass `onCancel` also weg, wenn ein Formular im `FormDialog` gerendert wird. Jeder Aufruf von `showModal` mountet eine frische Formular-Instanz, nachdem die vorherige Schließanimation beendet ist.

Im [Formular-Rezept](/docs/recipes/form) findest du die vollständigen Dateien für Seite und Dialog.

## Bestätigungen und eigene Modals

### `ConfirmButton`

Nutze `ConfirmButton`, wenn ein Button vor einer asynchronen Aktion eine Bestätigung einholen soll. Er rendert einen shadcn-`AlertDialog`, verhindert das Schließen, solange `onConfirm` läuft, zeigt einen Spinner, stellt Fehler direkt im Dialog dar (und markiert sie als behandelt, damit `createQueryClient` nicht doppelt toastet) und schließt bei Erfolg:

<!-- code 10 -->

Über `details` renderst du unter der Beschreibung zusätzlichen Inhalt (etwa eine Liste der gewählten Einträge bei einer Sammellöschung).

### `showConfirm`

Um aus imperativem Code (etwa einem Navigations-Guard oder einem eigenen Handler) eine Ja/Nein-Frage zu stellen, warte per await auf `showConfirm(...)`:

<!-- code 11 -->

### Eigene Modals mit `modalDialogProps`

Für jede eigene shadcn-Komponente (`Dialog`, `AlertDialog`, `Sheet` oder `Drawer`), die über `showModal(Modal, props)` geöffnet wird, spreadest du `modalDialogProps(useModal())`. Es verdrahtet `open`, `onOpenChange` (`modal.hide()`) und `onOpenChangeComplete` (`modal.remove()`):

<!-- code 12 -->

Rufe `modal.resolve(value)` vor `modal.hide()` auf, wenn der Aufrufer einen Rückgabewert von `await showModal(MyModal, props)` benötigt. Vollständige Signaturen findest du in der [Form-Referenz](/docs/ravand/form) und der [Dialog-Referenz](/docs/ravand/dialog).
