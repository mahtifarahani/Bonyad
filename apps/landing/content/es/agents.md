# Agentes, servidores MCP, CLI y Sketch

Bonyad entrega su documentación, recetas, generación de estructura y comprobaciones de lint directamente a los asistentes de código desde el mismo pipeline de compilación que alimenta la referencia. Todo se mantiene sincronizado con el código fuente de `@bonyad/ui`, `@bonyad/ravand` y `apps/demo`.

## Conecta los servidores MCP

Bonyad ofrece dos servidores [Model Context Protocol](https://modelcontextprotocol.io) de solo lectura; cada uno cubre su propio paquete y ninguno se importa en tu aplicación:

- **`@bonyad/ui-mcp`**: enseña `@bonyad/ui` a un asistente IA (búsqueda de componentes en inglés o persa, ejemplos, documentación de utilidades `locale`/`persian`/`theme`) y revisa su trabajo (`ui_doctor` / `bonyad-ui doctor`).
- **`@bonyad/ravand-mcp`**: enseña `@bonyad/ravand` a un asistente IA mediante recetas probadas y firmas TSDoc, e incluye también la CLI `ravand` (`ravand add`, `ravand check`), útil con o sin IA.

Instalar un paquete MCP por sí solo no hace nada hasta que lo añades a la configuración MCP de tu asistente. Tu aplicación funciona sin ningún servidor MCP, y un servidor MCP nunca sustituye a `@bonyad/ui` ni a `@bonyad/ravand`.

- **Un sitio o una aplicación** (`@bonyad/ui`): configura `@bonyad/ui-mcp`.
- **Un panel de administración** (`@bonyad/ui` + `@bonyad/ravand`): configura **ambos**, `@bonyad/ui-mcp` y `@bonyad/ravand-mcp` (`@bonyad/ravand-mcp` no incluye los componentes de UI).

Para Claude Code:

<!-- code 1 -->

Para Cursor, Windsurf, Codex o `.mcp.json` (ambos servidores):

<!-- code 2 -->

Si los instalas como dependencias de desarrollo (`pnpm add -D @bonyad/ui-mcp @bonyad/ravand-mcp`), ejecuta directamente los binarios `bonyad-ui-mcp` y `bonyad-ravand-mcp`. Dentro del propio monorepo de Bonyad, `.mcp.json` ejecuta los archivos compilados (`packages/ui-mcp/dist/index.js` y `packages/ravand-mcp/dist/index.js`) después de `pnpm build`.

### Transporte Streamable HTTP

Ambos paquetes incluyen también servidores Streamable HTTP sin estado para entornos alojados o compartidos:

| Paquete              | Binario                  | Puerto por defecto | Endpoint y comprobación de salud |
| -------------------- | ------------------------ | ------------------ | -------------------------------- |
| `@bonyad/ui-mcp`     | `bonyad-ui-mcp-http`     | `PORT=3939`        | `MCP_PATH=/mcp`, `GET /health`   |
| `@bonyad/ravand-mcp` | `bonyad-ravand-mcp-http` | `PORT=3940`        | `MCP_PATH=/mcp`, `GET /health`   |

Los cuerpos POST tienen un límite de 1 MiB (413 si superan el tamaño, 400 para JSON no válido). Ningún binario HTTP incluye autenticación: coloca TLS y autenticación delante antes de exponerlos fuera de localhost.

## Herramientas de `@bonyad/ui-mcp`

| Herramienta          | Qué hace                                                                                                                                                                                                                                                                                                                                                                                | Argumentos clave                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `ui_list_components` | Lista los componentes por categoría (shadcn base frente a añadidos de Bonyad) además de las utilidades `locale`, `persian` y `theme`                                                                                                                                                                                                                                                    | `kind` (`shadcn` \| `addition`), `category`, `includeRules`                        |
| `ui_find_component`  | Encuentra componentes y utilidades a partir de descripciones en inglés o persa (con normalización, lematización y búsqueda difusa)                                                                                                                                                                                                                                                      | `need` o `needs[]` (1–10), `limit`                                                 |
| `ui_get_component`   | Devuelve ruta de importación, exportaciones, variantes `tv`, piezas `data-slot`, props y ejemplos; también resuelve `locale`, `persian`, nombres de utilidades (como `formatMoney`) y `theme`                                                                                                                                                                                           | `name` o `names[]` (1–10), `detail` (`compact` \| `examples` \| `full`), `example` |
| `ui_doctor`          | Audita la carpeta de una aplicación buscando dependencias, hoja de estilos, `<html dir>` y `<html lang>`, alineación de `DirectionProvider`/`LocaleProvider`/`RavandProvider`, importaciones por subruta, `render` de UI SDK frente a `asChild`, iconos de Tabler, `tailwind-variants`, clases lógicas RTL, tokens de tema, botones de solo icono sin nombre y archivos shadcn copiados | `appDir` (ruta absoluta), `files[]` opcional                                       |

## Herramientas de `@bonyad/ravand-mcp`

| Herramienta             | Qué hace                                                                                                                                                                   | Argumentos clave                                                                                                                                                                                                 |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ravand_find`           | Búsqueda ordenada en recetas, exportaciones, enlaces de formulario y `staticData` de rutas en inglés o persa, con pistas sobre la siguiente herramienta                    | `query`, `limit` (por defecto `8`)                                                                                                                                                                               |
| `ravand_list_recipes`   | Lista todas las recetas funcionales de la demo con su número de archivos                                                                                                   | `includeRules`                                                                                                                                                                                                   |
| `ravand_get_recipe`     | Devuelve los archivos reales de la demo y notas de una receta (`setup`, `offset-list`, `bulk-and-row-actions`, `cursor-list`, `form`, `tabs`, `denied`)                    | `slug`, filtro opcional de subcadena de ruta `files[]`                                                                                                                                                           |
| `ravand_get_page_ideas` | Devuelve ideas de layout de paneles de administración reales (panel principal, informe, lista, detalle, cola de trabajo, tablero, ajustes, móvil): opciones, no plantillas | `page` (omítelo para ver las preguntas iniciales y los tipos de página)                                                                                                                                          |
| `ravand_get_api`        | Devuelve firmas TSDoc y ejemplos de exportaciones, un índice compacto de módulo (`table`, `form`, …), `fields` / `field.<Name>` o `staticData`                             | `name` o `names[]` (1–10), `includeTypes`                                                                                                                                                                        |
| `ravand_scaffold`       | Genera los archivos de un módulo de funcionalidad y notas de integración posteriores sin escribir en disco                                                                 | `feature`, `kinds[]` (`list`, `form`, `dialog`, `tabs`), `title`, `itemTitle`, `layout`, `client`, `locale` (cualquier etiqueta BCP 47, p. ej. `fa-IR`, `en-US`, `de-DE`, `ar-EG`), `routing` (`file` \| `code`) |
| `ravand_check`          | Ejecuta las reglas de estructura de Ravand sobre una aplicación o rutas concretas bajo `src/`                                                                              | `appDir` (ruta absoluta), `files[]` opcional                                                                                                                                                                     |

Todas las herramientas de ambos servidores son de solo lectura (`readOnlyHint: true`), y ambos servidores incluyen `instructions` integradas para que los agentes sepan cuándo invocar cada herramienta.

## CLI `ravand`

`@bonyad/ravand-mcp` también expone la CLI `ravand` para desarrolladores y pipelines de CI, impulsada exactamente por el mismo código de scaffold y validación que las herramientas MCP:

<!-- code 3 -->

### Opciones de `ravand add`

`ravand add <list|form|dialog|tabs>... <Feature>` escribe bajo `src/` por defecto, evita sobrescribir archivos existentes salvo que pases `--force`, e imprime los pasos de integración restantes (como reemplazar los tipos de ejemplo).

Una funcionalidad toma el idioma, el enrutamiento y el layout del panel. Mientras el panel conserve los archivos que escribió `ravand add panel`, el comando también registra y concede los permisos (`modules/Panel/auth.ts`), añade las rutas por código a `router.ts`, escribe datos simulados (`mocks/handlers/`) e indica qué cambió. Si has cambiado la forma de un archivo, imprime en su lugar las líneas que debes pegar:

| Opción                   | Por defecto                                                             | Propósito                                                                                                                                                                       |
| ------------------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--title <text>`         | Nombre de la funcionalidad                                              | Título de la lista, del menú y de la sección                                                                                                                                    |
| `--item-title <text>`    | Nombre singular de la funcionalidad                                     | Título en singular de la entidad para vistas de creación, edición y detalle                                                                                                     |
| `--layout <id>`          | El del panel; si no, `(app)`                                            | Carpeta de ruta del layout protegido o ID de la ruta padre                                                                                                                      |
| `--client <import>`      | `@/modules/API/client`                                                  | Módulo cliente HTTP que exporta `request` y `toSearchParams`                                                                                                                    |
| `--locale <bcp47>`       | `en-US` (o `fa-IR` si `--title`/`--item-title` contienen letras persas) | Locale BCP 47 (`fa-IR`, `en-US`, `de-DE`, `ar-EG`; las formas cortas `fa`/`en` funcionan). `fa*` escribe etiquetas en persa; el resto escribe etiquetas en inglés para traducir |
| `--routing <file\|code>` | El del panel; si no, `file`                                             | Rutas en archivos bajo `src/routes/`, o `modules/<Feature>/routes.tsx` para enrutamiento por código. Solo hace falta en un panel nuevo o para cambiarlo                         |
| `--dir <path>`           | `src`                                                                   | Directorio fuente de destino                                                                                                                                                    |
| `--dry-run`              | `false`                                                                 | Imprime los archivos generados sin escribir en disco                                                                                                                            |
| `--force`                | `false`                                                                 | Sobrescribe archivos existentes                                                                                                                                                 |

En un router por código propio, configura `trailingSlash: 'preserve'` en `createRouter` para que los enlaces a la pestaña índice pasen la comprobación de tipos. El panel generado ya lo tiene.

### Reglas de `ravand check`

`ravand check [dir]` omite `mocks/`, `test/`, archivos de test o historias y `*.gen.ts`, y aplica reglas estrictas de arquitectura:

| Regla             | Qué exige                                                                                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `package-subpath` | Importa solo `@bonyad/ravand/{app,router,table,form,layouts,dialog}` y `@bonyad/ui/<name>`                                                      |
| `module-import`   | Las importaciones entre módulos, compartidas (`@/components`, `@/hooks`, `@/utils`) y de ruta a módulo usan `@/...`; las internas son relativas |
| `module-folder`   | Cada funcionalidad y submódulo anidado bajo `modules/` es una carpeta en PascalCase (`modules/<Feature>/modules/<Sub>/`)                        |
| `route-file`      | Los archivos de ruta exportan solo `Route` (sin hooks, componentes ni funciones auxiliares)                                                     |
| `page-name`       | La página principal es `modules/<Feature>/Page.tsx` (`<Feature>Page`); las páginas hijas viven en `modules/<Feature>/modules/<Sub>/Page.tsx`    |
| `component-file`  | Cada componente vive en `components/<Name>/<Name>.tsx` con un barrel `index.ts` (fuera de `components/ui` copiados)                             |
| `http-client`     | Solo `modules/<Feature>/api.ts` (o un `api.ts` de submódulo) y `modules/API/` llaman al cliente HTTP o a `fetch`                                |
| `icons`           | Sin importaciones de `lucide-react` (usa `@tabler/icons-react`)                                                                                 |
| `class-utils`     | Sin `cva`, `clsx`, `tailwind-merge` ni `@/lib/utils` fuera de `components/ui` copiados                                                          |
| `escape-reason`   | Las excepciones deliberadas deben indicar un motivo                                                                                             |

Para documentar una excepción intencionada, añade un comentario en la línea anterior (o en la misma línea):

<!-- code 4 -->

`ravand check` silencia esa línea e informa del número total de excepciones para que los equipos puedan revisarlas con el tiempo.

## Archivos incluidos dentro de los paquetes

Incluso sin MCP, los agentes que trabajan dentro de una aplicación pueden leer la documentación empaquetada en `node_modules`:

- **`AGENTS.md`**: bloques de instrucciones concisos en `node_modules/@bonyad/ui/AGENTS.md` y `node_modules/@bonyad/ravand/AGENTS.md` listos para copiar o referenciar desde el `AGENTS.md` de tu proyecto.
- **`llms.txt` y documentación Markdown del paquete**: `@bonyad/ui/llms.txt`, `@bonyad/ui/llms-full.txt`, `@bonyad/ui/docs/*`, y las exportaciones equivalentes en `@bonyad/ravand` (`dist/llms.txt`, `dist/docs/fields.md`, `dist/docs/staticData.md`, `dist/docs/recipes/*.md`).
- **Skills**: definiciones de skills de TanStack Intent en `packages/ui/skills/` (`ui-setup`, `ui-components`, `ui-theme`) y `packages/ravand/skills/` (`ravand-setup`, `ravand-routes`, `ravand-list-page`, `ravand-form`, `ravand-dialogs`, `ravand-hotkeys`).

## Sketch

Sketch (`apps/sketch`) es una herramienta de prototipado por chat para pantallas de paneles de administración incluida en el repositorio de Bonyad. Un responsable de producto o diseñador describe una pantalla en persa; un agente construye un prototipo interactivo real con datos simulados y muestra una vista previa en vivo junto al chat. Las partes interesadas pueden señalar elementos renderizados, dejar comentarios, editar textos al vuelo, navegar por versiones y aprobar, generando un `summary.md` claro con la especificación acordada.

**Atribución**: Sketch se basa en Sketch de Vigen & Mahdi ([47vigen.com](https://47vigen.com)), publicado bajo licencia MIT con atribución (consulta `apps/sketch/LICENSE` y `apps/sketch/NOTICE`, que también documentan componentes adaptados de `vercel-labs/fx0`, `dyad`, `react-grab`, `shadcn` y `motion-primitives`).

### Cómo usa Sketch a Bonyad

- **Paneles Ravand reales**: el marco de vista previa (`apps/sketch/preview/mini-panel.tsx`) ejecuta una aplicación de TanStack Router con `RavandProvider`, `guard()` y `MainLayout`. Cada chat escribe una demo en `apps/sketch/demos/<chat>/` con `example.tsx` y `files/` (`routes.tsx`, `modules/<Feature>/...`, `mock-api.ts`).
- **Agente conectado por MCP**: cada sesión se conecta a los servidores MCP `bonyad-ui` y `bonyad-ravand`, y puede inspeccionar `apps/demo/src`, `packages/ui/src`, `packages/ravand/src` y `docs/`.
- **Comprobaciones automáticas en cada cambio**: Sketch analiza los archivos generados (`apps/sketch/server/lint/`) verificando importaciones por subruta, iconos válidos de Tabler, tokens de tema, clases lógicas RTL, textos en persa y reglas de `ravand check`, y comprueba la vista previa en vivo en Chromium sin interfaz gráfica.

### Ejecuta Sketch en local

Desde la raíz del repositorio de Bonyad:

<!-- code 5 -->

Configura `AGENT_BASE_URL`, `AGENT_API_KEY` y `AGENT_MODEL` (cualquier endpoint compatible con Anthropic) en `apps/sketch/.env.local`. Entre los ajustes opcionales están `AGENT_EFFORT` (`low`, `medium`, `high`, `xhigh`, `max`) y `FIGMA_TOKEN`. Después inicia la aplicación:

<!-- code 6 -->

La interfaz de chat y la API escuchan en `http://localhost:6010` y el servidor de vista previa en vivo en `http://localhost:6011`. Los chats, instantáneas y el estado del agente se guardan en `apps/sketch/.sketch/`.

Para ejecutar Sketch en Docker (con Chromium y servidores MCP compilados incluidos) en el puerto `4222` (vista previa en `4223`):

<!-- code 7 -->

## Guías relacionadas

- Empieza una nueva aplicación de UI en [Construye tu primera pantalla](/docs/start).
- Configura el enrutamiento, la autenticación y los layouts de Ravand en [Construye un panel de administración](/docs/panel).
- Sigue un plan de despliegue incremental en [Adopta Bonyad en varios equipos](/docs/adoption).
