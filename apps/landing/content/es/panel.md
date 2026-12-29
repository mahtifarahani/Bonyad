# Construye un panel de administración con Ravand

`@bonyad/ravand` completa a `@bonyad/ui` para construir paneles de administración. Conecta TanStack Router, TanStack Query, TanStack Table y TanStack Form con `@bonyad/ui`: preconfigura las factorías propias de TanStack y añade el marco del panel, guards de autenticación, listas sincronizadas con la URL, campos de formulario y diálogos imperativos sin ocultar las API de TanStack. **`@bonyad/ui` es obligatorio** junto a `@bonyad/ravand`.

Importa cada módulo desde su subruta dedicada; no hay exportación raíz:

| Subruta                  | Propósito                                                                                  | Referencia                                    |
| ------------------------ | ------------------------------------------------------------------------------------------ | --------------------------------------------- |
| `@bonyad/ravand/app`     | `RavandProvider`, `createQueryClient`, `ErrorsAdapter`                                     | [Referencia de App](/docs/ravand/app)         |
| `@bonyad/ravand/router`  | `staticData` tipado, `guard()`, `useCan`, `useMenu`, `useBreadcrumbs`, páginas por defecto | [Referencia de Router](/docs/ravand/router)   |
| `@bonyad/ravand/layouts` | `MainLayout`, `MainLayoutError`, `PageLayout`, `TabLayout`                                 | [Referencia de Layouts](/docs/ravand/layouts) |
| `@bonyad/ravand/table`   | `useAppTable`, `tableSearch`, `useTableSearch`, piezas de data-table y celdas              | [Referencia de Table](/docs/ravand/table)     |
| `@bonyad/ravand/form`    | `useAppForm`, `Form`, `FormActions`, `useLeaveGuard`, campos `field.*` enlazados           | [Referencia de Form](/docs/ravand/form)       |
| `@bonyad/ravand/dialog`  | `createModal`, `showModal`, `FormDialog`, `ConfirmButton`, `showConfirm`                   | [Referencia de Dialog](/docs/ravand/dialog)   |

## Instalación y configuración

Si todavía no has configurado `@bonyad/ui`, empieza por [Construye tu primera pantalla](/docs/start). Después añade `@bonyad/ravand` (con `@bonyad/ui` y las dependencias pares de TanStack) más `@bonyad/ravand-mcp` para la CLI `ravand` (`ravand add`, `ravand check`):

<!-- code 1 -->

Si programas con un asistente IA (Claude Code, Cursor, Codex...), añade **ambos** servidores MCP a su configuración: un panel usa tanto `@bonyad/ui` como `@bonyad/ravand`, y `@bonyad/ravand-mcp` no incluye los componentes de UI (consulta [Agentes, servidores MCP, CLI y Sketch](/docs/agents) para ver `.mcp.json`):

<!-- code 2 -->

Importa ambas hojas de estilos una vez en el CSS de entrada de tu aplicación (por ejemplo `src/styles/index.css`). `@bonyad/ui/styles.css` ya incluye Tailwind, así que no añadas `@import "tailwindcss"` otra vez.

<!-- code 3 -->

Configura el plugin de Vite de TanStack Router con `routeToken: '__layout'` para que los archivos de layout de carpeta usen `__layout.tsx`:

<!-- code 4 -->

## Adaptador de errores y cliente de queries

Concentra el análisis de errores del backend en un solo archivo (`src/modules/Panel/errors.ts`) para que formularios, tablas, diálogos de confirmación y toasts compartan el mismo mapeo:

<!-- code 5 -->

Pasa el adaptador a `createQueryClient({ errors })`. Devuelve un `QueryClient` estándar de TanStack con valores por defecto para paneles:

- Las queries no vuelven a cargarse al enfocar la ventana, nunca reintentan errores HTTP 4xx (mediante `errors.toStatus`) y reintentan otros fallos como máximo dos veces.
- Las mutaciones nunca se reintentan.
- Las mutaciones exitosas leen `meta.successMessage` (muestra un toast de Sonner) y `meta.invalidates` (invalida y espera cada clave de query).
- Las mutaciones fallidas muestran un toast de error salvo que `meta.errorMessage === false`, que `errors.toFieldErrors(error)` devuelva errores de campo o que el error se haya marcado como gestionado con `markErrorHandled(error)` (`Form` y `ConfirmButton` de Ravand lo hacen automáticamente).

<!-- code 6 -->

Pasa `config` a `createQueryClient({ errors, config })` para sobrescribir cualquier opción de `QueryClientConfig` de TanStack.

## Autenticación y permisos tipados

Ravand no guarda tokens ni estado de usuario. En su lugar, declara una sola vez tu unión de permisos mediante ampliación de módulo en `@bonyad/ravand/router` para que los errores tipográficos en `staticData.permission` o `useCan()` fallen al compilar con TypeScript, y expón un objeto `RavandAuth`:

<!-- code 7 -->

Los guards de ruta solo controlan la navegación en el cliente. Aplica siempre los permisos también en los endpoints del backend.

## Router y proveedor raíz

Crea el cliente de queries y el router en `src/router.ts`, pasando `{ queryClient, auth }` como contexto del router y registrando las páginas por defecto de Ravand (`PendingPage`, `ErrorPage` y `NotFoundPage`):

<!-- code 8 -->

En `src/main.tsx`, configura el locale de Zod (usa `z.config(z.locales.fa())` para mensajes de validación en persa) y renderiza `QueryClientProvider` envolviendo `RouterProvider`:

<!-- code 9 -->

Monta `RavandProvider` en `src/routes/__root.tsx`, dentro del router. Así los modales abiertos de forma imperativa con `showModal` pueden usar `Link`, `useNavigate` y otros hooks del router.

<!-- code 10 -->

`RavandProvider` monta `DirectionProvider`, `LocaleProvider`, `ThemeProvider`, `HotkeysProvider`, `ErrorsContext`, `ModalProvider` y `Toaster` de Sonner en un solo sitio; no vuelvas a montarlos por separado. Por defecto usa `locale="en-US"` y `dir={localeDirection(locale)}` (`"ltr"`). Para un panel en persa y RTL, pon `<html lang="fa" dir="rtl">` y pasa `locale="fa-IR"`. Para cualquier otro idioma (como alemán), pasa `locale="de-DE"`, `currency="EUR"`, `strings` (los textos de Ravand) y `uiStrings` (los textos de `@bonyad/ui`); las claves omitidas recurren al inglés. Consulta [Idiomas y dirección](/docs/persian).

## Layout protegido y guards

Coloca `guard()` una vez en la ruta de layout protegida sin segmento en la URL `src/routes/(app)/__layout.tsx`:

<!-- code 11 -->

Pasa `bottomNavigation` (opcional) a `MainLayout` y `MainLayoutError` para activar una barra de navegación inferior animada en móvil por debajo de `md` (`variant: 'floating' | 'docked'`, `maxItems`, `showMore`, `labelVisibility`) con soporte para el área segura de Apple iOS (`viewport-fit=cover`). Los elementos extra del menú pasan a un botón «Más» que abre el sheet de la barra lateral móvil, y cada ruta puede incluirse o excluirse con `staticData.menu.bottom`.

En cada navegación bajo `/(app)`:

1. Si `auth.isAuthenticated()` es `false`, `guard()` lanza una redirección a `${auth.loginPath}?redirect=<encoded current href>`.
2. Inspecciona `staticData.permission` en cada ruta coincidente. Si alguno falla en `auth.can(permission)`, lanza `AccessDeniedError`.
3. `MainLayoutError` envuelve `ErrorPage` dentro de `MainLayout`, de modo que la pantalla de «acceso denegado» mantiene visible la barra lateral y permite navegar a otra sección.

`auth.isAuthenticated()` responde al instante. Si la sesión solo vuelve tras una petición (un token en memoria, una cookie de renovación), un usuario con sesión iniciada contaría como desconectado al recargar la página. Pasa `ready` y `guard()` lo esperará primero. Devuelve siempre la misma promesa, porque `guard()` la pide antes de cada navegación. `refreshSession` debe terminar con normalidad cuando nadie ha iniciado sesión y fallar solo si falla la propia petición: la ruta muestra entonces su página de error.

<!-- code 12 -->

Dentro de los componentes de página, nunca dupliques las comprobaciones de acceso de ruta; usa `useCan()` solo para elementos condicionales de la interfaz, como botones de acción o columnas:

<!-- code 13 -->

Consulta la [receta de configuración](/docs/recipes/setup) y la [receta de ruta denegada](/docs/recipes/denied) para ver los archivos completos de la app demo.

## Metadatos de ruta y layouts

`@bonyad/ravand/router` amplía `StaticDataRouteOption` de TanStack Router con cinco campos:

| Campo                                                                                     | Usado por                                                                                                                             |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `title?: string`                                                                          | Etiqueta en barra lateral y pestaña, breadcrumbs (`useBreadcrumbs`), título de `PageLayout` y `document.title`                        |
| `icon?: RouteIcon`                                                                        | Icono de Tabler renderizado en `MainLayout` mediante `useMenu()`                                                                      |
| `permission?: Permission`                                                                 | Aplicado por `guard()`; las rutas sin permiso se ocultan en `useMenu()` y `TabLayout`                                                 |
| `menu?: { order?: number; bottom?: boolean; shortTitle?: string; badge?: ComponentType }` | Añade una ruta sin parámetros a la barra lateral en orden ascendente; `badge` muestra un componente junto al título, como un contador |
| `tab?: { order?: number; badge?: ComponentType }`                                         | Añade una ruta hija como pestaña con enlace en el `TabLayout` de su padre                                                             |

### Layout de sección (`__layout.tsx`)

El `__layout.tsx` de una carpeta define un título de breadcrumb compartido y un permiso de sección para todas las rutas hijas:

<!-- code 14 -->

Mantén las rutas anidadas en carpetas con un `__layout.tsx` en lugar de archivos planos con puntos como `orders.new.tsx` sin un layout `orders.tsx`, ya que eso dispara un error del generador del plugin de TanStack Router.

### MainLayout

`MainLayout` renderiza la `Sidebar` de shadcn alimentada por `useMenu()` (un `Sheet` en móvil) y una cabecera `SidebarInset` con `SidebarTrigger`. Pasa `brand` para la cabecera de la barra lateral y `toolbar` para controles de la barra superior, como un menú de usuario o el disparador de la paleta de comandos.

### PageLayout

`PageLayout` renderiza únicamente el marco de la página: una barra de `Breadcrumb` desde `useBreadcrumbs()` cuando la ruta está anidada (los títulos idénticos consecutivos de un layout y su ruta índice se agrupan en uno), el `<h1>` de la página, una `description` opcional, `actions` y `children`. También actualiza `document.title`. Los enlaces del breadcrumb a una lista que llama a `useRememberList('orders', search)` la abren con los últimos filtros, orden y página que tenía.

<!-- code 15 -->

Para un chat, un mapa o un tablero, `fill` hace que la página tenga exactamente la altura de la pantalla. La parte que se desplaza lleva `min-h-0 flex-1 overflow-y-auto`:

<!-- code 16 -->

### TabLayout

Usa `TabLayout` como componente de una ruta padre cuyas rutas hijas declaren `staticData.tab`. Cada pestaña renderiza un `<Link>` real, así que las pestañas tienen URL, el historial del navegador funciona y las pestañas cuyo `permission` falle en `useCan()` se ocultan mientras `guard()` sigue bloqueando el acceso directo por URL.

<!-- code 17 -->

<!-- code 18 -->

Las rutas hijas declaran `staticData.tab` y renderizan solo el contenido de su pestaña (sin otro `PageLayout`):

<!-- code 19 -->

Consulta la [receta de pestañas](/docs/recipes/tabs) para ver una vista de detalle completa en funcionamiento.

## Estructura de proyecto recomendada

Los paneles de Ravand mantienen ligeros los archivos de ruta y colocan la lógica de cada funcionalidad en carpetas recursivas `src/modules/<Feature>/`:

<!-- code 20 -->

Convenciones clave que verifica [`ravand check`](/docs/agents):

- Los archivos de ruta exportan únicamente `Route`: sin hooks, componentes ni funciones de carga de datos.
- Las páginas leen los parámetros de ruta y de búsqueda con `getRouteApi(...)` en lugar de importar archivos de ruta.
- Las páginas principales viven en `modules/<Feature>/Page.tsx` (exportando `<Feature>Page`); las páginas hijas viven en submódulos recursivos en PascalCase `modules/<Feature>/modules/<Sub>/Page.tsx` (exportando `<Feature><Sub>Page`, se admite singular).
- Cada componente vive en `components/<Name>/<Name>.tsx` con un barrel `index.ts` (fuera de `components/ui` copiados).
- Solo `modules/<Feature>/api.ts` (o un `api.ts` de submódulo) y `modules/API/` llaman al cliente HTTP o a `fetch`.
- Importa entre módulos (y desde los compartidos `@/components`, `@/hooks`, `@/utils`) con `@/...`, y dentro de un mismo módulo con rutas relativas.

## Siguientes pasos

- Construye tablas guiadas por la URL y paginación en [Listas y tablas](/docs/lists).
- Construye formularios reutilizables, validación y diálogos en [Formularios y diálogos](/docs/forms).
- Genera módulos y comprueba convenciones automáticamente con [Servidores MCP, CLI y Sketch](/docs/agents).
