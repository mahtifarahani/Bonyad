# Idiomas y dirección

`@bonyad/ui` y `@bonyad/ravand` funcionan en cualquier idioma, de derecha a izquierda o de izquierda a derecha. **La dirección de lectura y el idioma son independientes:** `DirectionProvider` controla únicamente el layout y el sentido de las flechas del teclado, mientras que `LocaleProvider` controla los textos integrados de los componentes, los dígitos, los calendarios y la moneda.

El principio de datos es el mismo en todos los idiomas: la **presentación** se adapta a la persona que usa la aplicación, mientras que los **datos** siguen siendo aptos para máquinas (`number`, cadenas ISO `"yyyy-MM-dd"`, `Date` y `File[]`).

El inglés (`en-US`, LTR) es el valor por defecto cuando no hay ningún proveedor montado. Los textos en inglés y persa vienen integrados, y el persa recibe atención especial (calendario jalali, números en letras y fuente YekanBakh incluida). Cualquier otro idioma funciona con el formato de `Intl` y su propio diccionario `strings`.

## Idioma separado de la dirección

### `DirectionProvider`

Envuelve tu aplicación en [`DirectionProvider`](/docs/ui/direction) de `@bonyad/ui/direction` y mantén su prop `direction` sincronizada con `<html dir>`:

<!-- code 1 -->

`DirectionProvider` configura la dirección de lectura de Base UI y mantiene sincronizados los componentes sensibles a la dirección, como [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), [`Sidebar`](/docs/ui/sidebar), [`Sheet`](/docs/ui/sheet) y [`Toaster`](/docs/ui/sonner):

- **[`Calendar`](/docs/ui/calendar):** asigna las teclas de flecha a la dirección de lectura activa (`ArrowLeft` avanza al día siguiente en RTL).
- **[`Carousel`](/docs/ui/carousel):** configura la dirección de desplazamiento, las flechas del teclado y la orientación de los cheurones.
- **[`Sidebar`](/docs/ui/sidebar) y [`Sheet`](/docs/ui/sheet):** coloca `Sidebar` al inicio de línea (derecha en RTL, izquierda en LTR) y `Sheet` al final de línea por defecto.

`DirectionProvider` nunca cambia textos, dígitos, moneda ni calendario. Su prop `direction` vale `"ltr"` por defecto.

### `LocaleProvider` y `useLocale`

Envuelve tu aplicación en `LocaleProvider` de `@bonyad/ui/locale` para establecer el `locale` BCP 47, una moneda ISO 4217 opcional (`currency`) y textos opcionales en `strings` (`Partial<UiStrings>`). Mantén `<html lang>` sincronizado con `locale`:

<!-- code 2 -->

Para cualquier otro idioma, los dígitos, separadores, nombres de meses, primer día de la semana y símbolos de moneda vienen de `Intl`. Pasa tu propio objeto `strings` para las etiquetas integradas de los componentes (cualquier clave omitida usa el inglés como alternativa):

<!-- code 3 -->

Anida un `LocaleProvider` dentro de otro cuando una zona concreta de la página use un idioma o una moneda distintos. Dentro de los componentes, llama a `useLocale()` para formatear valores igual que los campos de Bonyad:

<!-- code 4 -->

### En un panel Ravand (`RavandProvider`)

`RavandProvider` monta tanto `DirectionProvider` como `LocaleProvider` por ti. Por defecto usa `locale="en-US"` y `dir={localeDirection(locale)}` (`"ltr"`):

<!-- code 5 -->

### Cambio de idioma en tiempo de ejecución

Usa `localeDirection(locale)` de `@bonyad/ui/lib/locale` para obtener `'rtl'` o `'ltr'` a partir de una etiqueta BCP 47, y actualiza juntos `document.documentElement.lang`, `document.documentElement.dir`, `DirectionProvider` y `LocaleProvider`:

<!-- code 6 -->

Establecer `lang` actualiza la pila de fuentes según la escritura e indica a las tecnologías de asistencia qué voz y pronunciación usar, mientras que `dir` y `DirectionProvider` invierten el layout y la posición de los portales. Para valores inherentemente de izquierda a derecha (correos electrónicos, teléfonos, claves API, SKU) dentro de una pantalla RTL, pon `dir="ltr"` directamente en el campo o en el elemento de texto.

### Elegir dígitos o calendario en la etiqueta de locale

Las extensiones Unicode BCP 47 permiten elegir otro calendario (`ca`) o sistema numérico (`nu`) sin cambiar el idioma:

<!-- code 7 -->

### Textos de UI integrados (`@bonyad/ui/lib/ui-strings`)

`@bonyad/ui/lib/ui-strings` exporta `UiStrings`, `enUiStrings`, `faUiStrings`, `UiStringsContext` y `useUiStrings()`. `LocaleProvider` elige `faUiStrings` para locales `fa-*`, `enUiStrings` en el resto de casos, y combina encima cualquier sobrescritura que pases en `strings`.

### Fuentes por escritura

`theme.css` asigna `--ui-font-fa` (YekanBakh) a los idiomas de escritura árabe (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) y `--ui-font-en` (Inter / sistema) al resto de idiomas, basándose en `lang` y nunca en `dir`. Para una escritura que ninguna de las dos pilas cubre (como el japonés), apunta a `:lang(...)` después de importar `@bonyad/ui/styles.css`:

<!-- code 8 -->

### Límites

- **Traducciones:** solo los textos en inglés y persa vienen incluidos en `@bonyad/ui` y `@bonyad/ravand`. Cualquier otro idioma aporta su propio `strings` (y `uiStrings` en Ravand); las claves omitidas recurren al inglés.
- **Calendarios:** `DatePicker` y `DateRangePicker` renderizan cuadrículas de calendario jalali (`persian`) o de meses gregorianos. Los calendarios sin cuadrícula (como el islámico o el hebreo) recurren al gregoriano para que el selector y el texto formateado coincidan.

## Componentes adaptados al idioma

`@bonyad/ui` incluye componentes adicionales adaptados al idioma, escritos al estilo de shadcn y exportados al mismo nivel que los componentes base.

| Componente                                      | Importación                    | Contrato de valor                                      |
| ----------------------------------------------- | ------------------------------ | ------------------------------------------------------ |
| `LocaleProvider` / `useLocale`                  | `@bonyad/ui/locale`            | Proveedor / hook                                       |
| [`DatePicker`](/docs/ui/date-picker)            | `@bonyad/ui/date-picker`       | ISO `"yyyy-MM-dd"` \| `null`                           |
| [`DateRangePicker`](/docs/ui/date-range-picker) | `@bonyad/ui/date-range-picker` | `{ from: string; to?: string }` \| `null`              |
| [`JalaliCalendar`](/docs/ui/jalali-calendar)    | `@bonyad/ui/jalali-calendar`   | `Date` (`selected` / `onSelect` estándar de DayPicker) |
| [`NumberInput`](/docs/ui/number-input)          | `@bonyad/ui/number-input`      | `number \| null`                                       |
| [`NumberStepper`](/docs/ui/number-stepper)      | `@bonyad/ui/number-stepper`    | `number \| null`                                       |
| [`MoneyInput`](/docs/ui/money-input)            | `@bonyad/ui/money-input`       | `number \| null`                                       |
| [`PasswordInput`](/docs/ui/password-input)      | `@bonyad/ui/password-input`    | `string` (`value` / `onChange` estándar)               |
| [`FileDropzone`](/docs/ui/file-dropzone)        | `@bonyad/ui/file-dropzone`     | `File[]`                                               |

Todos estos campos siguen un contrato uniforme:

- **Controlado o no controlado:** `value` / `defaultValue` / `onValueChange` (salvo `PasswordInput`, que usa los estándar de `<input>`: `value` / `defaultValue` / `onChange`).
- **Las props pasan al elemento enfocable:** `id` (para `FieldLabel htmlFor`), `name`, `aria-invalid`, `onBlur` y `disabled` funcionan igual que en los campos nativos dentro de [`Field`](/docs/ui/field).
- **Validación centrada en el esquema:** los componentes no imponen reglas de negocio como rangos mínimo/máximo, límites de tamaño de archivo o campos obligatorios; mantenlas en el esquema del formulario (por ejemplo, Zod).

### `DatePicker` y `DateRangePicker`

Ambos selectores siguen a `LocaleProvider` para el calendario, los nombres de meses y días de la semana, los dígitos y el primer día de la semana (`۱۰ آذر ۱۴۰۵` en `fa-IR`, `Dec 1, 2026` en `en-US`, `1. Dez. 2026` en `de-DE`). En todos los casos `value` y `onValueChange` usan cadenas de fecha ISO seguras frente a zonas horarias (`"2026-12-01"`) o `null` (`{ from, to? }` para rangos).

- `placeholder` usa por defecto `UiStrings` activo (`Pick a date` / `'انتخاب تاریخ'`; `Pick a date range` / `'انتخاب بازهٔ تاریخ'`).
- `DateRangePicker` muestra dos meses en paralelo en escritorio, uno en móvil, y usa por defecto `' – '` en `rangeSeparator` (`' تا '` en persa).
- `calendarProps` reenvía cualquier prop del calendario (como `disabled={{ after: new Date() }}` o `captionLayout="dropdown"`).
- Al abrir el popover, el foco pasa directamente al día seleccionado (o a hoy).

<!-- code 9 -->

### `NumberInput`, `NumberStepper` y `useNumberInput`

Construidos sobre `useNumberField` de [raqam](https://github.com/47vigen/raqam) y renderizados con `Input` de shadcn (o `InputGroup` en `NumberStepper`). Aceptan dígitos persas (`۰–۹`), árabes (`٠–٩`) y latinos (`0–9`) en cualquier locale, muestran dígitos y separadores según `LocaleProvider` (o una sobrescritura `locale` por campo) y devuelven un `number` de JavaScript (o `null` si está vacío).

- `grouping`: inserta separadores de miles al escribir (`1,250,000` en `en-US`, `1.250.000` en `de-DE`, `۱٬۲۵۰٬۰۰۰` en `fa-IR`) y conserva la posición del cursor.
- `decimal`: permite parte decimal y cambia `inputMode` de `'numeric'` a `'decimal'`.
- `min`, `max`, `step`: ArrowUp / ArrowDown suman `step` (Shift: ×10) y se detienen en los límites; los valores escritos fuera de rango se ajustan al perder el foco.
- `useNumberInput` se exporta para reutilizar exactamente el mismo comportamiento en envoltorios personalizados de `<input>`.

<!-- code 10 -->

### `MoneyInput`

Envuelve `useNumberInput` dentro de [`InputGroup`](/docs/ui/input-group) con `grouping` activado y un complemento de unidad monetaria al final de línea.

- `unit` toma por defecto el símbolo de `currency` en `LocaleProvider` (por ejemplo `€` para `EUR`, `$` para `USD`), `'تومان'` en persa cuando no se define `currency`, o nada si no hay ninguno. Pasa `unit` para mostrar cualquier etiqueta personalizada o `React.ReactNode`.
- Las monedas con decimales activan `decimal` automáticamente (`decimal={false}` lo desactiva).

<!-- code 11 -->

### `PasswordInput`

Un [`InputGroup`](/docs/ui/input-group) que contiene un `<input>` de contraseña con `dir="ltr"` y un botón para mostrar u ocultar al final de línea con `aria-pressed`.

- `toggleLabel` sobrescribe la etiqueta accesible del botón alternador (por defecto `UiStrings['Show password']`).
- Usa las props estándar de `<input>` (`value`, `defaultValue`, `onChange`, `autoComplete`).

### `FileDropzone`

Un área de arrastrar y soltar archivos junto a la lista de archivos elegidos, construida con [`Empty`](/docs/ui/empty) e [`Item`](/docs/ui/item). El campo nativo de archivo permanece oculto (`tabIndex={-1}`, `aria-hidden`) mientras `id` se vincula al botón visible accesible con teclado.

- `value` / `defaultValue` / `onValueChange`: `File[]`
- `accept`, `multiple` (por defecto `false`), `disabled`
- Las etiquetas por defecto (`title`, `description`, `buttonLabel`, `removeLabel`) vienen de `UiStrings` en `LocaleProvider`, y los tamaños de archivo se formatean con `Intl.NumberFormat` en el locale activo (`12 kB` en `en-US`, `۱۲ کیلوبایت` en `fa-IR`).

## Utilidades de formato por locale (`@bonyad/ui/lib/locale`)

Dentro de componentes React, prefiere `useLocale()` de `@bonyad/ui/locale`. Fuera de React (gráficos, servidores, tests), importa desde `@bonyad/ui/lib/locale`:

| Función            | Firma                                                                             | Ejemplo de salida                                                                   |
| ------------------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `createFormatters` | `(locale: string, opts?: { currency?: string }) => Formatters`                    | `createFormatters('de-DE', { currency: 'EUR' }).formatMoney(1250)` → `'1.250,00 €'` |
| `localeDirection`  | `(locale: string) => 'ltr' \| 'rtl'`                                              | `localeDirection('ar-EG')` → `'rtl'`, `localeDirection('de-DE')` → `'ltr'`          |
| `resolveLocale`    | `(locale: string) => { dateLocale, language, region, calendar, numberingSystem }` | `resolveLocale('fa-IR').calendar` → `'persian'`                                     |
| `moneyUnit`        | `(locale: string, currency?: string) => string \| undefined`                      | `moneyUnit('de-DE', 'EUR')` → `'€'`, `moneyUnit('fa-IR')` → `'تومان'`               |
| `toLatinDigits`    | `(value: string) => string`                                                       | `toLatinDigits('۰۹۱۲-٣٤٥')` → `'0912-345'`                                          |
| `isISODate`        | `(value: string) => boolean`                                                      | `isISODate('2026-12-01')` → `true`                                                  |
| `toISODate`        | `(date: Date) => string`                                                          | `toISODate(new Date(2026, 11, 1))` → `'2026-12-01'`                                 |
| `parseISODate`     | `(value: string) => Date`                                                         | `parseISODate('2026-12-01')` → `new Date(2026, 11, 1)`                              |

> **Por qué importan `parseISODate` y `toISODate`:** `new Date('2026-12-01')` en JavaScript interpreta las cadenas de solo fecha como medianoche UTC, lo que puede retrasarlas un día en husos horarios UTC negativos. `formatDate`, `DatePicker`, `DateRangePicker`, `parseISODate` y `toISODate` siempre interpretan `yyyy-MM-dd` en hora local para que las selecciones del calendario nunca se desplacen un día.

## Soporte para persa

El persa cuenta con textos integrados (`faUiStrings` y `faRavandStrings`), la tipografía YekanBakh incluida, cuadrículas de calendario jalali y utilidades exclusivas para persa.

### `JalaliCalendar`

Envuelve [`Calendar`](/docs/ui/calendar) con `@daypicker/persian`: nombres de meses y días en persa, dígitos persas (`numerals="arabext"`), semanas que empiezan en sábado y `dir="rtl"` por defecto. Todas las props de `react-day-picker` funcionan, y las fechas de entrada y salida son instancias estándar de `Date` de JavaScript.

<!-- code 12 -->

### Utilidades exclusivas para persa (`@bonyad/ui/lib/persian`)

`@bonyad/ui/lib/persian` sigue disponible para aplicaciones exclusivamente en persa y utilidades propias de este idioma (siempre formatea en `fa-IR`, además de `numberToWords` y `parseJalaliDate`):

| Función           | Firma                                                                               | Ejemplo de salida                                       |
| ----------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `toPersianDigits` | `(value: string \| number) => string`                                               | `toPersianDigits('ORD-1405')` → `'ORD-۱۴۰۵'`            |
| `formatNumber`    | `(value: number, options?: Intl.NumberFormatOptions) => string`                     | `formatNumber(1250000)` → `'۱٬۲۵۰٬۰۰۰'`                 |
| `formatMoney`     | `(value: number, opts?: { unit?: string }) => string`                               | `formatMoney(1250000)` → `'۱٬۲۵۰٬۰۰۰ تومان'`            |
| `numberToWords`   | `(value: number) => string`                                                         | `numberToWords(1250)` → `'هزار و دویست و پنجاه'`        |
| `formatDate`      | `(value: Date \| string \| number, options?: Intl.DateTimeFormatOptions) => string` | `formatDate('2026-12-01')` → `'۱۰ آذر ۱۴۰۵'`            |
| `parseJalaliDate` | `(value: string) => Date \| null`                                                   | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` → `Date` (`2026-12-01`) |
| `formatRelative`  | `(value: Date \| string \| number, now?: Date \| number) => string`                 | `formatRelative(threeHoursAgo)` → `'۳ ساعت پیش'`        |

`toLatinDigits`, `isISODate`, `toISODate` y `parseISODate` también se reexportan desde `@bonyad/ui/lib/persian`.

## Layouts móviles y sobrescritura local de etiquetas

Usa `useIsMobile` para comportamientos que deban cambiar por debajo de 768 píxeles CSS. Devuelve `false` en el primer renderizado y después lee el viewport en un efecto. Usa CSS adaptable para el layout de modo que el primer pintado sea estable.

Anida un `LocaleProvider` con `strings` para sobrescribir etiquetas integradas dentro de un componente o subárbol sin alterar el locale exterior:

<!-- code 13 -->

## Siguientes pasos

- Aprende cómo funcionan las pilas de fuentes por escritura y las utilidades lógicas en [Estilos y temas](/docs/styling).
- Revisa la navegación por teclado RTL/LTR y las reglas para lectores de pantalla en [Accesibilidad](/docs/accessibility).
- Explora la documentación de componentes como [Date Picker](/docs/ui/date-picker), [Money Input](/docs/ui/money-input) y [File Dropzone](/docs/ui/file-dropzone).
