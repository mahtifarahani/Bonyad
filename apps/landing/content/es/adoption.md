# Adopta Bonyad en varios equipos

Empieza por una funcionalidad que los equipos reconstruyen una y otra vez. Una lista de pedidos es un buen piloto porque toca navegación, permisos, filtros, validación y mutaciones.

## Acuerda la propiedad

| Decisión      | Compartir en toda la organización                                               | Mantener en la funcionalidad                                     |
| ------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Diseño visual | [Variables del tema](/docs/styling), fuentes por idioma, estilos de foco        | Contenido de la página y etiquetas de campo                      |
| Navegación    | [Layout protegido](/docs/panel), adaptador de errores y vocabulario de permisos | Metadatos de ruta y permiso requerido                            |
| Datos         | Valores por defecto del cliente de queries y mapeo de errores de la API         | Claves de query, esquemas, parámetros de petición e invalidación |
| Edición       | [Convenciones de campos](/docs/ravand/fields) y comportamiento de diálogos      | Valores por defecto, reglas de validación y mutación de guardado |

Empieza con una sola versión de los paquetes en cada aplicación. Incluye los cambios de versión en la misma revisión que las pruebas de humo de la funcionalidad piloto.

## Migra una pantalla existente

1. Anota una URL de lista que funcione, una edición válida y una ruta denegada. Consérvalas como pruebas de aceptación.
2. Instala [Bonyad UI](/docs/start). Importa su hoja de estilos una vez en el punto de entrada de la aplicación y revisa si hay resets en conflicto. Limita las sobrescrituras de marca a la hoja de estilos de tu aplicación.
3. Reemplaza un campo a la vez. En un campo de importe, guarda el número en el estado del formulario y dale formato solo en el límite de entrada/salida. Prueba con dígitos latinos, persas y árabes. Consulta [Idiomas y dirección](/docs/persian).
4. Si la aplicación ya usa TanStack, reutiliza su cliente de queries y su router. Compara tus proveedores con la [receta de configuración](/docs/recipes/setup) antes de añadir Ravand. Evita crear otro cliente dentro de una funcionalidad.
5. Mantén los archivos de ruta ligeros. Coloca las peticiones y los esquemas en el módulo de la funcionalidad. Mueve la edición compartida a un formulario de pedido que pueda renderizarse en una página o en un [diálogo](/docs/ravand/dialog).
6. Aplica los permisos en la API. Los guards de ruta controlan la navegación y no pueden proteger un endpoint del backend.

## Comprueba el piloto antes del despliegue

- Abre el enlace guardado en una pestaña nueva. Confirma que se aplican los mismos filtros, la misma ordenación y la misma página.
- Guarda desde la página y desde el diálogo. Confirma que la lista se actualiza y que una petición fallida conserva el borrador.
- Prueba la [lista de comprobación de teclado y accesibilidad](/docs/accessibility) en ambas direcciones. Verifica la fuente, las fechas y las unidades monetarias con un lector nativo.
- Repite el piloto en una segunda funcionalidad. Mantén los helpers locales hasta que tres páginas reales necesiten el mismo comportamiento.

## Ejecuta la aplicación de referencia

Desde el [repositorio](https://github.com/mahtifarahani/Bonyad), usa Node 24 y la versión de pnpm fijada en el manifiesto raíz.

<!-- code 1 -->

Abre [el panel local](http://localhost:5190). La demo usa MSW para que puedas inspeccionar pedidos, registros paginados por cursor y una página de informes denegada sin backend. Para ejecutar las comprobaciones de estructura y las pruebas de extremo a extremo desde la raíz del repositorio, compila primero el workspace.

<!-- code 2 -->
