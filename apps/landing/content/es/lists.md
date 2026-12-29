# Listas y tablas

`@bonyad/ravand/table` une TanStack Table v9 (`createTableHook`) con los parámetros de búsqueda de TanStack Router y los componentes de tabla de datos de `@bonyad/ui`. Los filtros, la ordenación y la paginación viven en la URL para que las recargas, el historial del navegador y los enlaces compartidos conserven exactamente la misma vista de lista.

## Cómo funciona una lista desde servidor

Cada lista con datos del servidor sigue un flujo de cuatro pasos:

1. **Declara el contrato de URL** en `schemas.ts` con `tableSearch(...)`.
2. **Valida y limpia los parámetros de búsqueda** en la ruta con `validateSearch` y `search: { middlewares: tableSearchMiddlewares(schema) }`.
3. **Mapea los parámetros de búsqueda a argumentos de la API** en `api.ts` usando `queryOptions`.
4. **Vincula la ruta con la tabla** en `Page.tsx` propagando `useTableSearch(route, schema)` dentro de `useAppTable(...)`.

Nunca guardes filtros, ordenación ni números de página en `useState` de React.

## Define el esquema de URL con `tableSearch`

`tableSearch()` devuelve un esquema de Zod que cubre filtros, ordenación y paginación. Los valores no válidos en los parámetros de consulta vuelven automáticamente a los valores por defecto en lugar de romper la ruta.

<!-- code 1 -->

### Esquemas de filtro admitidos

`table.DataTableToolbar` lee el tipo de Zod de cada filtro y `.meta({ label, options, placeholder })` para generar el control correspondiente:

| Esquema                             | Control en la barra de herramientas                                                  | Valor en la URL                   |
| ----------------------------------- | ------------------------------------------------------------------------------------ | --------------------------------- |
| `z.string().optional()`             | Campo de búsqueda de texto con debounce                                              | `q=ORD-1001`                      |
| `z.enum([...]).optional()`          | Desplegable de selección única (`options` mapea valores a etiquetas)                 | `status=paid`                     |
| `z.array(z.enum([...])).optional()` | Popover de selección múltiple por facetas                                            | `status=["paid","pending"]`       |
| `z.boolean().optional()`            | Selector sí/no                                                                       | `active=true`                     |
| `z.number().optional()`             | `NumberInput`                                                                        | `minTotal=500000`                 |
| `dateRange().optional()`            | `DateRangePicker` (calendario del locale: jalali en `fa-IR`, gregoriano en el resto) | `createdAt=2026-01-01~2026-01-31` |

Opciones de `tableSearch`:

- `filters`: mapa de clave en URL a esquema de Zod.
- `sort`: nombres de campo permitidos para ordenar (`sort=total` ascendente, `sort=-total` descendente).
- `defaultSort`: cadena de ordenación por defecto, como `'-createdAt'`.
- `pageSize`: número inicial de filas por página (por defecto `20`).
- `pageSizes`: opciones mostradas en el selector de paginación (por defecto `[10, 20, 50, 100]`).
- `pagination`: `'offset'` (por defecto, `page` empezando en 1) o `'cursor'` (cadena `cursor`).

## Asocia el esquema a la ruta

Pasa `ordersSearch` a `validateSearch` y registra `tableSearchMiddlewares(ordersSearch)`. El middleware quita los valores por defecto (`page=1`, `pageSize` por defecto y `defaultSort`) para mantener los enlaces cortos (`/orders` en lugar de `/orders?page=1&pageSize=10&sort=-createdAt`).

<!-- code 2 -->

## Mapea el estado de búsqueda a tu API

Mantén la traducción de parámetros de consulta en `api.ts` para que los nombres de parámetros del backend nunca se filtren a las páginas. Usa `parseDateRange()` para dividir una cadena `dateRange()` en `{ from, to? }`:

<!-- code 3 -->

## Define columnas y celdas

Construye las columnas con `createAppColumnHelper<T>()`, que expone los componentes de cabecera y celda prerregistrados de Ravand:

<!-- code 4 -->

Detalles de columnas:

- `header.DataTableColumnHeader` muestra un menú ascendente/descendente/ocultar solo cuando el ID de la columna está en el array `sort` de `tableSearch` (o en cualquier columna ordenable de una tabla en memoria). Añade `meta: { label: '...' }` en las columnas con cabeceras JSX para que el menú de visibilidad de columnas muestre un nombre legible.
- Una columna de presentación con `id: 'actions'` queda fijada automáticamente al final de línea al desplazar horizontalmente.
- `selectColumn<T>()` añade checkboxes de selección por página y por fila. Como `useAppTable` usa `row.id` como `getRowId` por defecto, la selección se conserva al cambiar de página.

Componentes de celda integrados (todos renderizan `—` para `null`, `undefined` o `''`):

| Celda              | Qué renderiza                                                                   | Props extra                                                                    |
| ------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `cell.TextCell`    | Cadena de texto simple                                                          | —                                                                              |
| `cell.LtrCell`     | Texto de izquierda a derecha dentro de RTL (códigos, correos, teléfonos)        | `digits`                                                                       |
| `cell.NumberCell`  | Dígitos del locale con separador de miles (`tabular-nums`)                      | `options?: Intl.NumberFormatOptions`                                           |
| `cell.MoneyCell`   | Importe formateado según `locale` y `currency` (`$1,250.00`, `۱٬۲۵۰٬۰۰۰ تومان`) | `unit?: string`, `currency?: string`                                           |
| `cell.DateCell`    | Fecha en el locale (`Dec 1, 2026`, `۱۰ آذر ۱۴۰۵`)                               | `withTime?: boolean`                                                           |
| `cell.StatusCell`  | `@bonyad/ui/badge` con etiqueta y variante mapeadas                             | `labels`, `variants?` (`default` \| `secondary` \| `destructive` \| `outline`) |
| `cell.BooleanCell` | Icono de verificación/cruz con texto para lectores de pantalla                  | `yes?`, `no?`                                                                  |

## Renderiza la página de lista

Propaga `useTableSearch(route, schema)` dentro de `useAppTable`. Pasa `placeholderData: keepPreviousData` en `useQuery` para que las filas anteriores sigan visibles con un spinner en la esquina mientras carga la siguiente página o filtro.

<!-- code 5 -->

### Qué gestiona cada pieza de la tabla

- `useTableSearch`: lee `pagination` y `sorting` desde la URL, navega con `replace: true` y vuelve a la página 1 (o limpia `cursor`) cada vez que cambia un filtro, el orden o el tamaño de página.
- `table.DataTableToolbar`: renderiza controles para cada filtro de `tableSearch`, un botón para limpiar filtros cuando hay alguno activo, `actions` opcionales al final de línea y el menú de visibilidad de columnas (`viewOptions={false}` lo oculta). Pasa una función de renderizado para reemplazar los controles generados conservando el botón de limpiar filtros y las opciones de columnas:

<!-- code 6 -->

- `table.DataTable`: gestiona automáticamente todos los estados de la query: filas skeleton mientras `isPending`, un estado vacío de error con botón de reintentar usando `ErrorsAdapter.toMessage`, un estado vacío filtrado con botón para limpiar filtros, un estado vacío sin filtros (`emptyTitle` sobrescribe el mensaje por defecto) y una capa atenuada con spinner cuando `isFetching && !isPending`.
- `table.DataTableSelectionBar`: aparece solo cuando hay filas seleccionadas mediante `selectColumn()`, muestra el recuento de selección y un botón para limpiar, y pasa `(rows, clear)` a tus botones de acciones masivas.

Consulta la [receta de lista con offset](/docs/recipes/offset-list) y la [receta de acciones masivas y de fila](/docs/recipes/bulk-and-row-actions).

## Paginación por cursor

Para historiales de solo inserción o tablas grandes sin recuento total de filas, configura `pagination: 'cursor'` en `tableSearch`. La URL usa `cursor` en lugar de `page`:

<!-- code 7 -->

En la página, omite `rowCount` y pasa los cursores de la API a `table.DataTablePagination`:

<!-- code 8 -->

Pasa `prev: ''` cuando la página anterior es la primera (lo que elimina `?cursor` de la URL), y `null` o `undefined` para deshabilitar el botón. Consulta la [receta de lista con cursor](/docs/recipes/cursor-list).

`next` y `prev` también aceptan una función, para una API sin cursor anterior en la que la página guarda los cursores por los que ha pasado:

<!-- code 9 -->

Para una lista que crece, pasa el resultado de `useInfiniteQuery` como `loadMore`. Un único botón para cargar más sustituye entonces a las páginas y al tamaño de página:

<!-- code 10 -->

## Acciones de fila y acciones masivas

Combina `OrderRowActions` y `DataTableSelectionBar` con `ConfirmButton` de `@bonyad/ravand/dialog` para operaciones destructivas:

<!-- code 11 -->

En las acciones masivas, llama a `clear()` (recibido como segundo argumento de `DataTableSelectionBar`) cuando la mutación termine para cerrar la barra una vez eliminadas las filas.

## Tablas en memoria y celdas personalizadas

Para tablas pequeñas dentro de una pestaña de detalle o un diálogo que no necesitan estado en la URL ni paginación, llama directamente a `useAppTable({ columns, data })`:

<!-- code 12 -->

Para registrar celdas o cabeceras propias del proyecto, extiende `ravandTableOptions` con `createTableHook` de TanStack Table v9 en `src/modules/Panel/table.ts`:

<!-- code 13 -->

Ten en cuenta que `@bonyad/ravand` apunta a TanStack Table v9, donde el estado de la tabla se lee con `table.state` en lugar de `table.getState()`. Consulta la [referencia de API de Table](/docs/ravand/table) para ver todas las exportaciones.
