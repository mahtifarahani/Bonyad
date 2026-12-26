# Estilos y temas

`@bonyad/ui` aplica estilos a los componentes con Tailwind CSS v4, propiedades personalizadas CSS en OKLCH y [tailwind-variants](https://www.tailwind-variants.org). Todo llega a través de una sola importación de hoja de estilos (`@bonyad/ui/styles.css`) que aporta una paleta clara y oscura inspirada en HeroUI, una escala de superficies por capas, pilas de fuentes según la escritura, respuesta táctil al pulsar y contraste WCAG AA de serie.

## Cómo se estructura `@bonyad/ui/styles.css`

Importar `@bonyad/ui/styles.css` en el CSS de entrada de tu aplicación carga cinco capas internas en orden:

<!-- code 1 -->

Dentro del paquete, esa entrada compone:

1. **`globals.css`**: importa `tailwindcss`, `tw-animate-css` y `shadcn/tailwind.css`, declara `@custom-variant dark (&:is(.dark *));` y mapea las variables CSS semánticas a tokens `@theme inline` de Tailwind.
2. **`fonts.css`**: registra la fuente variable integrada `YekanBakh` (`YekanBakh-VF.woff2`, pesos `100 900`, `font-display: swap`).
3. **`theme.css`**: el único archivo de marca. Define las paletas de color OKLCH clara (`:root:not(.dark)`) y oscura (`.dark`), la escala de superficies, los radios, las sombras, las curvas de animación y las pilas de fuentes según la escritura (`--ui-font-fa`, `--ui-font-en`).
4. **`surfaces.css`**: acabado de componentes con especificidad cero (`:where(...)`) dentro de `@layer components`: escalado táctil al pulsar, brillo sutil en botones primarios sólidos, sombras elevadas en modales, popups con efecto cristal esmerilado, controles deslizantes e interruptores con rebote y alternativas para `prefers-reduced-motion`.
5. **`cursor.css`**: restaura `cursor: pointer` en elementos interactivos habilitados (`button`, `[role="button"]`, pestañas, elementos de menú, checkboxes, radios, interruptores, comboboxes, `label[for]`, `summary`, `select`), anulando el reset `cursor: default` de Tailwind v4 en botones.
6. **`@source '../'`**: indica a Tailwind CSS v4 que escanee automáticamente las clases compiladas de los componentes de `@bonyad/ui`.

Como cada regla de `surfaces.css` usa `:where(...)` dentro de `@layer components`, cualquier clase de utilidad de Tailwind que pases mediante `className` (`@layer utilities`) la sobrescribe limpiamente sin conflictos de especificidad.

## Tokens semánticos de color

Usa clases semánticas de Tailwind (`bg-background`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`) en lugar de valores hexadecimales fijos, literales `oklch(...)` o colores directos de la paleta de Tailwind (`bg-blue-500`, `text-emerald-600`).

### Paleta y escala de superficies

Bonyad sigue una escala de elevación deliberada para que las superficies se separen con claridad tanto en modo claro como en modo oscuro:

- **Modo claro:** lienzo frío y sutil (`--background`) → tarjetas, campos y popovers en blanco puro (`--card`, `--field-surface`, `--popover`) con bordes finos y sombras suaves multicapa.
- **Modo oscuro:** lienzo profundo (`--background`) → tarjetas elevadas (`--card`) → popovers aún más elevados (`--popover`), cada uno con bordes finos y un realce superior interior de `1px`.

| Token                    | Ejemplo de utilidad         | Claro (`:root:not(.dark)`) | Oscuro (`.dark`)         | Función                                          |
| ------------------------ | --------------------------- | -------------------------- | ------------------------ | ------------------------------------------------ |
| `--background`           | `bg-background`             | `oklch(0.978 0.002 260)`   | `oklch(0.125 0.006 260)` | Lienzo de la página                              |
| `--foreground`           | `text-foreground`           | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Texto principal por defecto                      |
| `--card`                 | `bg-card`                   | `oklch(1 0 0)`             | `oklch(0.165 0.007 260)` | Tarjetas y paneles elevados                      |
| `--card-foreground`      | `text-card-foreground`      | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Texto dentro de tarjetas                         |
| `--popover`              | `bg-popover`                | `oklch(1 0 0)`             | `oklch(0.2 0.008 260)`   | Diálogos, menús y popovers                       |
| `--popover-foreground`   | `text-popover-foreground`   | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Texto dentro de capas superpuestas               |
| `--primary`              | `bg-primary`                | `oklch(0.488 0.217 262)`   | `oklch(0.66 0.18 256)`   | Color de marca azul eléctrico                    |
| `--primary-foreground`   | `text-primary-foreground`   | `oklch(1 0 0)`             | `oklch(0.125 0.006 260)` | Texto sobre superficies primarias                |
| `--secondary`            | `bg-secondary`              | `oklch(0.955 0.005 260)`   | `oklch(0.24 0.009 260)`  | Superficie neutra suave (`variant="secondary"`)  |
| `--secondary-foreground` | `text-secondary-foreground` | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Texto sobre superficies secundarias              |
| `--muted`                | `bg-muted`                  | `oklch(0.955 0.004 260)`   | `oklch(0.215 0.008 260)` | Rellenos y bandas sutiles                        |
| `--muted-foreground`     | `text-muted-foreground`     | `oklch(0.5 0.012 260)`     | `oklch(0.71 0.01 260)`   | Texto secundario y de ayuda (contraste AA)       |
| `--accent`               | `bg-accent`                 | `oklch(0.955 0.006 260)`   | `oklch(0.25 0.01 260)`   | Fondos al pasar el cursor y en elementos activos |
| `--accent-foreground`    | `text-accent-foreground`    | `oklch(0.175 0.01 260)`    | `oklch(0.97 0.003 260)`  | Texto sobre rellenos de acento                   |
| `--destructive`          | `text-destructive`          | `oklch(0.535 0.215 25)`    | `oklch(0.72 0.17 22)`    | Errores y acciones destructivas (contraste AA)   |
| `--success`              | `text-success`              | `oklch(0.5 0.136 150)`     | `oklch(0.77 0.18 152)`   | Completado, aprobado                             |
| `--warning`              | `text-warning`              | `oklch(0.53 0.133 53)`     | `oklch(0.82 0.155 75)`   | Requiere atención                                |
| `--info`                 | `text-info`                 | `oklch(0.51 0.112 238)`    | `oklch(0.77 0.125 235)`  | En curso, aviso neutro                           |
| `--border`               | `border-border`             | `oklch(0.905 0.004 260)`   | `oklch(1 0 0 / 8%)`      | Separadores finos y bordes de tarjeta            |
| `--input`                | `border-input`              | `oklch(0.88 0.006 260)`    | `oklch(1 0 0 / 12%)`     | Bordes de campos de entrada                      |
| `--ring`                 | `ring-ring`                 | `var(--primary)`           | `var(--primary)`         | Anillos de foco                                  |
| `--sidebar`              | `bg-sidebar`                | `oklch(0.985 0.002 260)`   | `oklch(0.14 0.007 260)`  | Fondo de la barra lateral                        |

Además de los tokens estándar de shadcn, `theme.css` define tokens de control e interacción usados internamente por los componentes:

- `--primary-hover`: relleno más oscuro o más claro al pasar el cursor sobre botones primarios sólidos
- `--field-surface`: fondo de campo (`oklch(1 0 0)` en modo claro, `oklch(1 0 0 / 3.5%)` en modo oscuro)
- `--input-hover`: color de borde al pasar el cursor en campos de entrada y botones outline
- `--control-border-strong`: borde con contraste 3:1+ para checkboxes y botones de radio
- `--control-track`: fondo de pista sin marcar para interruptores y sliders
- `--overlay-scrim`: velo de fondo para modales y drawers (`oklch(0.2 0.015 260 / 24%)` claro, `oklch(0 0 0 / 55%)` oscuro)

### Colores de estado

`--success` (completado, aprobado), `--warning` (requiere atención), `--info` (en curso) y `--destructive` (error, eliminar) transmiten significado y nunca se usan como decoración. Todos cumplen el contraste AA en ambos temas. Una tonalidad más luminosa `-soft` de cada uno (`bg-success-soft/16`) tiñe badges y alertas; úsala siempre con opacidad, nunca como color de texto. [`Button`](/docs/ui/button), [`Badge`](/docs/ui/badge) y [`Alert`](/docs/ui/alert) los aceptan mediante `color`, separado de la forma en `variant` (`default` sólido, `secondary` suave, `outline`, `ghost`, `link`), así que ambos se combinan. Asigna cada estado de tu dominio a un `color`:

<!-- code 2 -->

## Personalizar la marca de una aplicación

Para aplicar tu propio color de marca o radio de borde, sobrescribe las propiedades personalizadas CSS **después** de `@import '@bonyad/ui/styles.css';`.

Fíjate en que `theme.css` declara los tokens de color del modo claro dentro de `:root:not(.dark)` en lugar de `:root` a secas. Como `:root:not(.dark)` tiene más especificidad que `.dark`, sobrescribe los colores del modo claro dentro de `:root:not(.dark)` (y los del modo oscuro dentro de `.dark`) para que los ajustes claros nunca pisen el modo oscuro por error:

<!-- code 3 -->

`--success`, `--warning`, `--info` y `--destructive` se sobrescriben de la misma manera. En modo claro, sobrescribe también el tono `-soft` correspondiente (`--success-soft`: mismo matiz, más luminoso).

Al personalizar la marca, mantén los valores en `oklch(...)` y verifica el contraste WCAG AA (al menos `4.5:1` para el texto sobre `--primary` y para los enlaces `--primary` sobre `--background` y `--card`). Consulta [Accesibilidad](/docs/accessibility) para ver los objetivos exactos de contraste.

## Modo oscuro

El modo oscuro se controla con la clase `.dark` en `<html>` (`@custom-variant dark (&:is(.dark *));`). Altérnalo con `document.documentElement.classList.toggle('dark', isDark)` o intégralo con `next-themes` (que [`Toaster`](/docs/ui/sonner) también lee):

<!-- code 4 -->

## Tipografía y fuentes según la escritura

Bonyad gestiona dos pilas de fuentes integradas en `:root`:

- `--ui-font-fa`: `'YekanBakh', ui-sans-serif, system-ui, ...` (YekanBakh viene incluida en `@bonyad/ui` y solo se descarga cuando se usa)
- `--ui-font-en`: `'Inter Variable', 'Inter', ui-sans-serif, system-ui, ..., 'YekanBakh', sans-serif` (carga Inter por tu cuenta si la prefieres en lugar de la fuente del sistema)

La pila activa (`--ui-font-sans`) cambia automáticamente según el **atributo `lang`** del elemento por tipo de escritura (`:lang(fa, ar, ur, ckb, ps, sd, ug)` recibe `--ui-font-fa`; cualquier otro `[lang]` recibe `--ui-font-en`), **no** según su atributo `dir`. Esta decisión es intencionada:

- Una isla `<span lang="en">API Key</span>` dentro de una página en persa o árabe se renderiza automáticamente con `--ui-font-en`.
- Un `<Input dir="ltr" />` de teléfono u OTP dentro de una página `<html lang="fa">` conserva la fuente de escritura árabe en lugar de cambiar bruscamente de fuente.

Para sustituir una de esas dos pilas en tu aplicación, carga tu archivo de fuente y sobrescribe `--ui-font-fa` o `--ui-font-en` en `:root`. Para una tercera escritura (como el japonés), apunta directamente a `:lang(...)`:

<!-- code 5 -->

**No** sobrescribas `--font-sans` ni `--ui-font-sans` directamente en `:root`: `--font-sans` queda integrado mediante `@theme inline` de Tailwind y `--ui-font-sans` se reasigna en cada regla `:lang(...)`.

La escala tipográfica también sigue `lang` por escritura. Los idiomas de escritura árabe (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) reciben un `text-xs` de 13px, líneas más altas (`text-sm` pasa a 14/22px en lugar de 14/20px) y sin espaciado entre letras, porque rompe las letras ligadas; el resto de idiomas conserva los valores por defecto de Tailwind. Las mismas clases `text-sm`, `leading-snug` y `tracking-tight` funcionan en todos los idiomas. Para cambiar un tamaño, define su token en `:root`, por ejemplo `--text-sm`.

## Radios, sombras y movimiento táctil

`theme.css` mapea directamente a utilidades de Tailwind los tokens semánticos de radio, sombra y transición:

- **Radios:** `--radius` (`0.875rem`), `--radius-sm` (`0.5rem`), `--radius-md` (`0.625rem`), `--radius-lg` (`0.875rem`), `--radius-xl` (`1rem`), `--radius-2xl` (`1.25rem`) y `--field-radius` (`var(--radius-md)`).
- **Sombras:**
  - `shadow-xs` → `--shadow-field` (campos de entrada y botones outline)
  - `shadow-sm` → `--shadow-surface` (tarjetas y paneles)
  - `shadow-md` → `--shadow-overlay` (popovers, menús y tooltips)
  - `shadow-lg` → `--shadow-overlay-lg` (diálogos, diálogos de alerta y drawers)
  - `--shadow-primary`: elevación suave con color y realce superior interior en botones primarios
- **Movimiento:**
  - `--ease-smooth`: `cubic-bezier(0.22, 1, 0.36, 1)` (curva de transición por defecto de Tailwind, `180ms`)
  - `--ease-spring`: `cubic-bezier(0.34, 1.36, 0.64, 1)` (botones de interruptores y sliders)
  - `--ui-press-scale`: `0.97` (escalado táctil sutil al pulsar en botones, toggles y enlaces de paginación)

Los popups flotantes (`PopoverContent`, `SelectContent`, `DropdownMenuContent`, `ComboboxContent`, `HoverCardContent` y submenús) reciben automáticamente un fondo sutil de cristal esmerilado (`backdrop-filter: blur(18px) saturate(160%)`) cuando el navegador lo soporta, manteniendo `--popover` opaco para que el contraste del texto sea predecible. Todo el escalado táctil y las transiciones con rebote se desactivan automáticamente bajo `@media (prefers-reduced-motion: reduce)`.

## Escribir estilos de componentes con `tailwind-variants`

Usa `cn` y `tv` de `tailwind-variants` en lugar de `class-variance-authority`, `clsx`, `tailwind-merge` o un helper local en `@/lib/utils`:

<!-- code 6 -->

[`Button`](/docs/ui/button) y [`Toggle`](/docs/ui/toggle) también admiten la firma funcional `className={(state) => ...}` de Base UI; Bonyad resuelve la función antes de pasar el resultado a `tv`.

## Layout RTL y LTR con utilidades lógicas

Nunca uses utilidades físicas de izquierda/derecha en código de layout ni de componentes. Tailwind CSS v4 incluye utilidades lógicas que se invierten automáticamente entre `dir="rtl"` y `dir="ltr"`:

| Evita (físicas)                | Usa (lógicas)                  | Significado                                        |
| ------------------------------ | ------------------------------ | -------------------------------------------------- |
| `ml-*`, `mr-*`                 | `ms-*`, `me-*`                 | Margen en inicio / final de línea                  |
| `pl-*`, `pr-*`                 | `ps-*`, `pe-*`                 | Relleno en inicio / final de línea                 |
| `left-*`, `right-*`            | `start-*`, `end-*`             | Desplazamiento en inicio / final de línea          |
| `border-l`, `border-r`         | `border-s`, `border-e`         | Borde en inicio / final de línea                   |
| `rounded-l-*`, `rounded-r-*`   | `rounded-s-*`, `rounded-e-*`   | Radio de esquinas en inicio / final de línea       |
| `rounded-tl-*`, `rounded-tr-*` | `rounded-ss-*`, `rounded-se-*` | Esquinas superior inicial / superior final         |
| `rounded-bl-*`, `rounded-br-*` | `rounded-es-*`, `rounded-ee-*` | Esquinas inferior inicial / inferior final         |
| `text-left`, `text-right`      | `text-start`, `text-end`       | Alineación del texto según la dirección de lectura |

### Iconos direccionales e islas LTR

- **Iconos direccionales** (flechas y cheurones que indican «siguiente» o «atrás»): apóyate en los componentes de Bonyad que ya los invierten (como [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel) y [`Pagination`](/docs/ui/pagination)), o añade `rtl:rotate-180` a tu propio icono direccional.
- **Islas LTR en páginas RTL**: envuelve los datos inherentemente de izquierda a derecha (correos electrónicos, URL, teléfonos, códigos de seguimiento y fragmentos de código) en `dir="ltr"`.

<!-- code 7 -->

## Siguientes pasos

- Profundiza en `LocaleProvider`, los campos adaptados al idioma y las utilidades para persa en [Idiomas y dirección](/docs/persian).
- Consulta cómo cumple el tema los estándares de contraste y movimiento WCAG 2.2 AA en [Accesibilidad](/docs/accessibility).
- Explora primitivas con estilos como [Button](/docs/ui/button), [Card](/docs/ui/card) y [Badge](/docs/ui/badge).
