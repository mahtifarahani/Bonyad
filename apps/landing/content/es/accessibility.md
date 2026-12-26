# Accesibilidad

`@bonyad/ui` apunta a **WCAG 2.2 AA** tanto en layouts RTL como LTR, en modo claro y oscuro, con navegación completa por teclado. Cada componente se apoya en primitivas de [Base UI](https://base-ui.com) y se verifica mediante auditorías automáticas con `axe-core` en modo claro y oscuro, pruebas unitarias de roles y nombres ARIA, y pruebas de teclado en Chromium real.

## Qué resuelve `@bonyad/ui` por ti

### Contraste de color WCAG AA verificado

El tema OKLCH por defecto de Bonyad (`@bonyad/ui/styles.css`) corrige las carencias de contraste de los temas neutros estándar para que el texto cumpla WCAG AA (`4.5:1`) y los controles de interfaz no textuales alcancen `3:1` en ambos temas:

- **Modo claro:**
  - `--primary-foreground` sobre `--primary`: `5.10:1` (`6.16:1` al pasar el cursor)
  - `--primary` sobre `--background`: `4.78:1`
  - `--secondary-foreground` sobre `--secondary`: `16.6:1`
  - `--muted-foreground` sobre `--muted`: `5.26:1` (`5.63:1` sobre `--background`)
  - `--destructive` sobre su tinte suave: `4.5:1+`
  - `--control-border-strong` (checkboxes y radios) sobre blanco: `3.64:1`
- **Modo oscuro:**
  - `--primary-foreground` sobre `--primary`: `6.42:1`
  - `--primary` sobre `--card`: `6.13:1` (`5.75:1` sobre `--popover`)
  - `--muted-foreground` sobre `--popover`: `7.03:1`
  - `--destructive` sobre su tinte al 20%: `4.9:1+`

Los popups flotantes mantienen `--popover` opaco bajo el efecto esmerilado de `backdrop-filter` para que el contraste del texto en primer plano siga siendo predecible pase lo que pase por detrás. Si sobrescribes tokens de tema en tu aplicación, vuelve a comprobar estos pares de primer plano y fondo frente a los umbrales AA.

### Movimiento reducido

`surfaces.css` respeta `@media (prefers-reduced-motion: reduce)`. Cuando el usuario prefiere movimiento reducido, se desactiva el escalado al pulsar (`scale: none`) en botones, toggles, enlaces de paginación, checkboxes, radios, interruptores y controles deslizantes, y la duración de las transiciones baja a `0.01ms`.

### Etiquetas localizadas para lectores de pantalla

Envolver tu aplicación en `LocaleProvider` de `@bonyad/ui/locale` (o `RavandProvider` en un panel) localiza las etiquetas accesibles integradas, incluidos los botones de cierre de diálogos (`Close` / `بستن`), spinners de carga (`Loading` / `در حال بارگذاری`), enlaces de paginación, controles de carrusel y disparadores de barra lateral móvil, según el `locale` activo (no según `dir`). Los textos en inglés y persa vienen incluidos; para otro idioma o redacción propia, pasa `strings` a `LocaleProvider` (o `uiStrings` a `RavandProvider`). Configura siempre `<html lang>` (por ejemplo `en`, `fa`, `de`, `ar`) acorde a tu contenido para que los lectores de pantalla elijan la voz y las reglas de pronunciación adecuadas (consulta [Idiomas y dirección](/docs/persian)).

### Navegación por teclado en RTL

Bonyad corrige las primitivas base allí donde el comportamiento de teclado en RTL fallaría:

- **[`Calendar`](/docs/ui/calendar) y [`JalaliCalendar`](/docs/ui/jalali-calendar):** el foco del DOM sigue correctamente al botón del día activo de DayPicker (`ref` reenviado a `CalendarDayButton`), y las teclas de flecha siguen la dirección de lectura activa: en RTL, `ArrowLeft` avanza al día siguiente y `ArrowRight` retrocede al anterior.
- **[`DatePicker`](/docs/ui/date-picker) y [`DateRangePicker`](/docs/ui/date-range-picker):** abrir el popover con el teclado sitúa el foco directamente en el día seleccionado (o en hoy) y devuelve el foco al botón disparador al cerrarlo.
- **[`Carousel`](/docs/ui/carousel):** las flechas horizontales siguen el orden visual de las diapositivas tanto en RTL como en LTR.
- **[`NumberInput`](/docs/ui/number-input) y [`MoneyInput`](/docs/ui/money-input):** al editar dígitos dentro de un número con separadores de miles, el cursor vuelve a la posición exacta del dígito antes de la siguiente pulsación.
- **[`FileDropzone`](/docs/ui/file-dropzone):** deja el `<input type="file">` oculto fuera del orden de tabulación (`tabIndex={-1}`, `aria-hidden`) y reenvía `id` al botón disparador visible; los archivos elegidos se renderizan como `role="listitem"` dentro de `ItemGroup` (`role="list"`) con etiquetas para quitar cada archivo.
- **[`Sidebar`](/docs/ui/sidebar):** se abre y cierra limpiamente desde el teclado con `Ctrl+B` / `Cmd+B`.

## Patrones esenciales en tu aplicación

Las primitivas accesibles siguen dependiendo de una semántica correcta en el código de tu aplicación. Sigue estos patrones; cada uno proviene directamente de auditorías reales de accesibilidad.

### 1. Pasa `nativeButton={false}` al renderizar enlaces dentro de `Button`

El [`Button`](/docs/ui/button) de Base UI asume por defecto la semántica de un `<button>` nativo. Siempre que uses la prop `render` para renderizar un elemento que no sea un botón, como `<a>`, `<span>` o un `<Link>` del router, añade `nativeButton={false}`:

<!-- code 1 -->

Omitir `nativeButton={false}` deja atributos propios de botón nativo sobre un elemento de enlace.

### 2. Vincula etiquetas, descripciones y errores con `Field`

Conecta cada campo de entrada, incluidos `DatePicker`, `NumberInput`, `MoneyInput`, `PasswordInput` y `FileDropzone`, a un [`FieldLabel`](/docs/ui/field) haciendo coincidir `htmlFor` e `id`. Propaga el estado de validación con `data-invalid` en `Field`, `aria-invalid` en el control enfocable y renderiza el texto de error dentro de `FieldError` (que añade `role="alert"`):

<!-- code 2 -->

### 3. Mantén un único `<main>` y encabezados claros

- [`SidebarInset`](/docs/ui/sidebar) **es** el elemento `<main>` de la página. Nunca anides otro `<main>` dentro de `SidebarInset`.
- Da nombres descriptivos a las regiones de navegación (`<nav aria-label="Main navigation">`) cuando una página tenga más de un `<nav>`.
- Renderiza un único `<h1>` por página, incluidas las vistas vacías, 404 y de acceso denegado.

### 4. Pon nombre a cada diálogo, popover y botón de solo icono

- Incluye siempre `DialogTitle` dentro de [`Dialog`](/docs/ui/dialog) y `AlertDialogTitle` dentro de [`AlertDialog`](/docs/ui/alert-dialog). Si el diseño oculta el título visualmente, aplica `className="sr-only"` en lugar de omitirlo.
- Da un `aria-label` a cada [`PopoverContent`](/docs/ui/popover) sin encabezado explícito (por ejemplo, `<PopoverContent aria-label="Filter options">`).
- Añade siempre un `aria-label` a los botones que solo muestran un icono:

<!-- code 3 -->

### 5. Marca los spinners dentro de botones como `aria-hidden`

[`Spinner`](/docs/ui/spinner) renderiza `role="status"` y un `aria-label` localizado (`Loading` / `در حال بارگذاری`) para funcionar por sí solo. Dentro de un botón que ya tiene texto visible, oculta el spinner a las tecnologías de asistencia y pon `aria-busy` en el botón:

<!-- code 4 -->

### 6. Usa etiquetas estables con `aria-pressed` para alternadores

En botones alternadores binarios, como un selector de tema, un filtro activable o el botón de mostrar contraseña, mantén **un** nombre accesible estable y comunica el estado con `aria-pressed`, en lugar de cambiar la etiqueta del botón al hacer clic. [`PasswordInput`](/docs/ui/password-input) sigue exactamente este patrón (`aria-label={toggleLabel}` + `aria-pressed={visible}`).

### 7. Etiqueta los checkboxes de selección de tabla

En tablas o listas seleccionables, da a cada [`Checkbox`](/docs/ui/checkbox) de cabecera y de fila un `aria-label` descriptivo:

<!-- code 5 -->

## Probar la accesibilidad en tu aplicación

Combina dos capas de comprobaciones para detectar regresiones antes de publicar:

### Pruebas de componentes (Vitest + Testing Library)

Busca los elementos por su rol y nombre accesibles (`getByRole`, `getByLabelText`) y realiza las interacciones con `userEvent.tab()` y `userEvent.keyboard()` en lugar de hacer clic en nodos internos del DOM:

<!-- code 6 -->

### Auditorías de página completa (Playwright + `@axe-core/playwright`)

Ejecuta `axe-core` en Chromium real tanto en modo claro como en modo oscuro, incluidos diálogos, menús y popovers abiertos, y prueba flujos de teclado (como las flechas del calendario en RTL) que jsdom no puede simular:

<!-- code 7 -->

## Siguientes pasos

- Revisa la configuración inicial de `DirectionProvider`, `LocaleProvider` y `<html lang dir>` en [Primeros pasos](/docs/start).
- Consulta todos los tokens de color OKLCH y los estilos de movimiento reducido en [Estilos y temas](/docs/styling).
- Aprende sobre `LocaleProvider`, textos de UI localizados y campos adaptados al idioma en [Idiomas y dirección](/docs/persian).
- Consulta primitivas accesibles de formularios y capas superpuestas como [Field](/docs/ui/field), [Dialog](/docs/ui/dialog) y [Popover](/docs/ui/popover).
