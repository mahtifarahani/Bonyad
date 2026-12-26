# Primeros pasos

Construye un formulario de pedido con campos compartidos, validación, un selector de fecha adaptado al idioma y un botón para cambiar de idioma. Cuando funcione, añade `@bonyad/ravand` para construir un [panel de administración con Ravand](/docs/panel) completo.

¿Ya tienes una aplicación React? [Instala los paquetes](#2-install-bonyad-ui-and-tailwind-css-v4) y conserva tu proyecto actual. Si tu equipo ya usa Bonyad, ve directo al [ejemplo de formulario](#6-build-your-first-form) o [únete a una adopción en marcha](/docs/adoption).

## ¿Qué paquetes necesitas?

Dos paquetes van en tu aplicación y dos son herramientas de desarrollo para quien escribe el código (los cuatro comparten el mismo número de versión):

- **Para un sitio o una aplicación:** empieza con `@bonyad/ui`. Si programas con un asistente IA (Claude Code, Cursor, Codex...), añade también `@bonyad/ui-mcp` a su configuración MCP. Tu aplicación funciona sin él, e instalar un paquete MCP no hace nada hasta que lo configuras.
- **Para un panel de administración:** añade `@bonyad/ravand` sobre `@bonyad/ui` (completa `@bonyad/ui` con rutas, tablas, formularios, layouts y diálogos) más `@bonyad/ravand-mcp` (CLI y servidor MCP). Un panel usa ambos paquetes, así que configura **ambos**, `@bonyad/ui-mcp` y `@bonyad/ravand-mcp`, para un asistente IA (`@bonyad/ravand-mcp` no incluye los componentes de UI). Consulta [Construye un panel de administración](/docs/panel) y [Agentes, servidores MCP, CLI y Sketch](/docs/agents).

## Requisitos previos

- **Node.js** 24 (recomendado para la configuración de Vite de abajo)
- **React** 19 (`react` y `react-dom` `^19.0.0`)
- **Tailwind CSS** v4 (`tailwindcss` `^4.3.0`)

## 1. Crea una aplicación Vite con React y TypeScript

Si aún no tienes un proyecto, crea uno con Vite:

<!-- code 1 -->

También puedes usar `npm` o `yarn` si lo prefieres; solo sustituye tu gestor de paquetes en los comandos siguientes.

## 2. Instala `@bonyad/ui` y Tailwind CSS v4

Instala `@bonyad/ui`, su librería de iconos (`@tabler/icons-react`), `tailwind-variants` para combinar clases y crear variantes en tu propio código, y el plugin de Vite para Tailwind v4:

<!-- code 2 -->

Si escribes código con un asistente IA, añade también `@bonyad/ui-mcp` a su configuración MCP:

<!-- code 3 -->

## 3. Activa el plugin de Tailwind en Vite

Registra `tailwindcss()` junto a `react()` en `vite.config.ts`:

<!-- code 4 -->

## 4. Importa la hoja de estilos

Reemplaza el contenido de `src/index.css` por una sola importación:

<!-- code 5 -->

Asegúrate de que `src/main.tsx` importa `./index.css`.

`@bonyad/ui/styles.css` es la única hoja de estilos que necesita tu aplicación. Ya incluye:

- `@import "tailwindcss"`, `tw-animate-css` y las utilidades de Tailwind de shadcn
- `@source '../'` para que Tailwind escanee automáticamente los componentes de `@bonyad/ui` dentro de `node_modules`
- Los tokens de tema OKLCH claro y oscuro, radios de borde, sombras de elevación y tokens de movimiento
- La fuente variable integrada `YekanBakh` (`100`–`900`)
- Acabado táctil de superficies y cursor de puntero por defecto en controles interactivos

**No** añadas `@import "tailwindcss";` ni una directiva `@source` para `@bonyad/ui`, porque duplica la salida de Tailwind y rompe el orden de la cascada.

## 5. Configura el idioma del documento, la dirección y los proveedores raíz

Bonyad funciona en cualquier idioma, RTL o LTR. La dirección de lectura (`<html dir>` y `DirectionProvider`) y el idioma (`<html lang>` y `LocaleProvider`) se configuran por separado. Sin proveedores, los componentes usan inglés (`en-US`) de izquierda a derecha por defecto.

Actualiza `index.html`:

<!-- code 6 -->

Para una aplicación en persa y RTL, usa `<html lang="fa" dir="rtl">` en su lugar.

A continuación, envuelve tu aplicación en [`DirectionProvider`](/docs/ui/direction), `LocaleProvider`, [`TooltipProvider`](/docs/ui/tooltip) y [`Toaster`](/docs/ui/sonner) en `src/main.tsx`:

<!-- code 7 -->

`DirectionProvider` configura la dirección de lectura de Base UI y mantiene sincronizados los componentes sensibles a la dirección, como [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), [`Sidebar`](/docs/ui/sidebar), [`Sheet`](/docs/ui/sheet) y [`Toaster`](/docs/ui/sonner). `LocaleProvider` define de forma independiente las etiquetas integradas de los componentes, los dígitos, el calendario y la moneda (consulta [Idiomas y dirección](/docs/persian) para persa, alemán y otros idiomas).

> Si estás construyendo un panel de administración con `@bonyad/ravand`, `RavandProvider` renderiza `DirectionProvider`, `LocaleProvider`, `TooltipProvider` y `Toaster` por ti. Consulta [Construye un panel de administración](/docs/panel).

## 6. Construye tu primer formulario

Reemplaza `src/App.tsx` con el ejemplo siguiente. Muestra:

- Cambio dinámico de idioma, RTL/LTR (mediante `localeDirection`) y modo claro/oscuro sincronizados con `<html>`, `DirectionProvider` y `LocaleProvider`
- Campos de formulario accesibles con [`Field`](/docs/ui/field), `FieldLabel`, `FieldDescription` y `FieldError`
- Un campo de correo electrónico LTR dentro de una página RTL (`dir="ltr"`)
- [`MoneyInput`](/docs/ui/money-input) adaptado al idioma (acepta dígitos persas, árabes y latinos, y devuelve `number | null`)
- [`DatePicker`](/docs/ui/date-picker) adaptado al idioma (gregoriano en `en-US`, jalali en `fa-IR`, siempre devuelve una cadena ISO `"yyyy-MM-dd"`)
- Utilidades lógicas de Tailwind (`ms-auto`, `text-start`) y tokens semánticos del tema

<!-- code 8 -->

Ejecuta `pnpm dev`, abre la URL del servidor local y prueba a escribir dígitos persas (`۲۵۰۰۰۰۰`) en el campo de importe, elegir una fecha jalali con el teclado y alternar entre RTL/LTR y modo claro/oscuro.

## Convenciones clave

Si ya conoces shadcn/ui, casi todo se traslada directamente. Ten presentes estas cinco convenciones:

### 1. Una importación por subruta para cada componente

No existe un barrel raíz en `@bonyad/ui`. Importa cada componente desde su propia subruta:

<!-- code 9 -->

| shadcn/ui                           | `@bonyad/ui`                  |
| ----------------------------------- | ----------------------------- |
| `@/components/ui/<name>`            | `@bonyad/ui/<name>`           |
| `@/hooks/use-mobile`                | `@bonyad/ui/hooks/use-mobile` |
| `cn` de `@/lib/utils`               | `cn` de `tailwind-variants`   |
| `cva` de `class-variance-authority` | `tv` de `tailwind-variants`   |

### 2. Prop `render` de Base UI en lugar de `asChild`

`@bonyad/ui` usa primitivas de Base UI, no de Radix UI. No existe la prop `asChild`. Compón disparadores y elementos polimórficos con la prop `render`:

<!-- code 10 -->

Pasa siempre `nativeButton={false}` cuando `render` reemplaza un [`Button`](/docs/ui/button) por un elemento que no es un botón (`a`, `span` o un `Link` del router) para que Base UI mantenga válidas la semántica de teclado y ARIA.

### 3. Iconos de Tabler con `data-icon`

Usa `@tabler/icons-react`. Dentro de botones y badges, marca los iconos iniciales o finales con `data-icon="inline-start"` o `data-icon="inline-end"` para que el espaciado se ajuste automáticamente en RTL y LTR:

<!-- code 11 -->

### 4. Solo clases CSS lógicas

Escribe `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`, `rounded-e-*` y `text-start` en lugar de clases físicas como `ml-`, `right-` o `text-left`. Consulta [Estilos y temas](/docs/styling) para ver la equivalencia completa.

### 5. Personalizar un solo componente localmente

Nunca edites archivos dentro de `node_modules/@bonyad/ui`. Si una aplicación necesita marcado personalizado para un componente concreto, cópialo en tu proyecto usando la CLI de shadcn con el preset de Bonyad (`@bonyad/ui/configs/components.json`, que usa el estilo `base-vega`, `rtl: true` e iconos `tabler`):

<!-- code 12 -->

Después edita tu copia local mientras sigues importando el resto de componentes desde `@bonyad/ui/<name>`.

## Errores comunes

- **Importar directamente desde `@bonyad/ui`:** `@bonyad/ui` no tiene punto de entrada raíz. Importa siempre `@bonyad/ui/<name>` (por ejemplo, `@bonyad/ui/button`).
- **Importar `tailwindcss` dos veces:** `@bonyad/ui/styles.css` ya contiene `@import "tailwindcss"`. Eliminar cualquier `@import "tailwindcss"` duplicado evita errores en el orden de utilidades y en la sobrescritura del tema.
- **Desajuste entre `dir` y `DirectionProvider`, o falta de `LocaleProvider`:** la prop `direction` de `DirectionProvider` vale `"ltr"` por defecto y controla solo el layout y las teclas de flecha. Si pones `<html dir="rtl">` sin `<DirectionProvider direction="rtl">`, los menús, sheets, barras laterales y calendarios se abrirán por el lado equivocado. Para cambiar los textos integrados, los dígitos, la moneda y el calendario al persa u otro idioma, monta `LocaleProvider` junto a él.
- **Usar `asChild`:** Base UI ignora `asChild` o lanza error. Usa `render={<... />}` en su lugar.
- **Usar `lucide-react`, `cva`, `clsx` o `tailwind-merge`:** unifica el proyecto en `@tabler/icons-react` y `cn` / `tv` de `tailwind-variants`.
- **Usar colores hexadecimales o de paleta sin semántica (`text-emerald-600`):** representa el estado con la prop `color` de [`Badge`](/docs/ui/badge) (`success`, `warning`, `info`, `destructive`) y usa tokens semánticos como `bg-card` y `text-muted-foreground`.

## Siguientes pasos

- Aprende cómo funcionan los tokens, las fuentes, el modo oscuro y las utilidades lógicas en [Estilos y temas](/docs/styling).
- Explora la configuración de idiomas, los campos de fecha, número e importe adaptados al idioma y las utilidades para persa en [Idiomas y dirección](/docs/persian).
- Revisa las prácticas de WCAG 2.2 AA y los patrones de teclado en [Accesibilidad](/docs/accessibility).
- ¿Construyes una interfaz de administración completa basada en datos? Consulta [Construye un panel de administración](/docs/panel).
- Explora las referencias de componentes empezando por [Button](/docs/ui/button), [Field](/docs/ui/field) y [Date Picker](/docs/ui/date-picker).
