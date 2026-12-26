# Documentación de Bonyad

Bonyad ofrece a los equipos de una organización una forma compartida de construir paneles de administración. Un equipo que lanza su segundo panel puede reutilizar las convenciones del primero para la navegación, los permisos, las listas y los formularios.

## Elige tu punto de partida

- **[Construye tu primera pantalla](/docs/start)**. Configura React, Tailwind y Bonyad UI en una aplicación nueva. Comprueba que un formulario funciona en ambas direcciones de texto.
- **[Construye un panel de administración](/docs/panel)**. Configura Ravand, conecta el router a la autenticación y añade un layout protegido.
- **[Adopta Bonyad en varios equipos](/docs/adoption)**. Decide qué convenciones compartir y migra un panel existente una funcionalidad a la vez.
- **[Conecta un asistente de código](/docs/agents)**. Da a tu editor acceso a los mismos componentes y recetas que usa tu equipo.

## Cómo encajan los paquetes

| Paquete              | Qué aporta                                                                       | Empieza aquí                                                                                     |
| -------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `@bonyad/ui`         | Componentes de Base UI, tema compartido, campos adaptados al idioma y utilidades | [Button](/docs/ui/button), [Date Picker](/docs/ui/date-picker), [tokens de tema](/docs/ui/theme) |
| `@bonyad/ravand`     | Integración de TanStack para rutas, datos, formularios y diálogos                | [App](/docs/ravand/app), [Router](/docs/ravand/router), [Layouts](/docs/ravand/layouts)          |
| `@bonyad/ui-mcp`     | Búsqueda de componentes, ejemplos y comprobaciones de UI                         | [Herramientas de UI](/docs/agents)                                                               |
| `@bonyad/ravand-mcp` | Recetas de panel, generación de estructura y comprobaciones de arquitectura      | [Herramientas de Ravand](/docs/agents)                                                           |

## Encuentra una capa

| Capa                 | Qué configuras                                              | Referencia                                                                                            |
| -------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| App y Query          | Proveedores, mapeo de errores, valores por defecto de caché | [API de App](/docs/ravand/app)                                                                        |
| Router y Auth        | Contexto de ruta, guards y permisos tipados                 | [API de Router](/docs/ravand/router), [metadatos de ruta](/docs/ravand/staticData)                    |
| Layouts y pestañas   | Navegación, breadcrumbs y pestañas de detalle               | [API de Layouts](/docs/ravand/layouts), [receta de pestañas](/docs/recipes/tabs)                      |
| Tabla y filtros      | Columnas, ordenación, estado en URL y paginación            | [API de Table](/docs/ravand/table), [receta de cursor](/docs/recipes/cursor-list)                     |
| Formulario y diálogo | Enlace de campos, validación y estado modal                 | [API de Form](/docs/ravand/form), [campos](/docs/ravand/fields), [API de Dialog](/docs/ravand/dialog) |
| UI y localización    | Tokens compartidos, dirección del texto y formato           | [Estilos](/docs/styling), [Idiomas y dirección](/docs/persian), [accesibilidad](/docs/accessibility)  |
| MCP, CLI y Sketch    | Búsqueda de componentes, scaffold de módulos y prototipado  | [Herramientas de desarrollo](/docs/agents)                                                            |

## Sigue un pedido por el panel

Empieza con la [configuración del panel](/docs/recipes/setup). Construye una [lista de pedidos](/docs/lists) cuyos filtros sobrevivan a una recarga. Añade [acciones de fila y masivas](/docs/recipes/bulk-and-row-actions) y luego reutiliza el [mismo formulario de pedido](/docs/forms) en una ruta y en un diálogo. Comprueba qué ve un usuario cuando [no tiene permiso](/docs/recipes/denied).

Las páginas de referencia se generan desde la misma fuente que los servidores MCP. Las recetas muestran los archivos reales de la [app demo](https://github.com/mahtifarahani/Bonyad/tree/main/apps/demo), incluida su API simulada y sus datos de muestra en persa. Sustituye la capa simulada y las importaciones propias de la demo al adaptar una receta.
