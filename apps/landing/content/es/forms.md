# Formularios y diálogos

`@bonyad/ravand/form` enlaza cada campo de `@bonyad/ui` con TanStack Form (`useAppForm`), y `@bonyad/ravand/dialog` proporciona modales imperativos, confirmaciones y diálogos de formulario adaptables.

Las páginas y los formularios permanecen estrictamente separados: escribe un componente de formulario una sola vez y renderízalo tanto dentro de una ruta con [`PageLayout`](/docs/panel) como dentro de un `FormDialog`.

## Define el esquema y los valores por defecto del formulario

Mantén juntos en `schemas.ts` el esquema de validación de Zod, el tipo de valores del formulario, los valores iniciales vacíos y el mapeador de servidor a formulario:

<!-- code 1 -->

Fíjate en que `MoneyInput` y `NumberInput` guardan `number | undefined` (`undefined` cuando están vacíos), así que el estado del formulario permite campos numéricos vacíos antes de validar mientras `orderFormSchema.parse(value)` produce números estrictamente tipados al enviar.

## Construye un componente de formulario reutilizable

Usa `useAppForm`, `<Form form={form}>`, `<form.AppField>`, `<FormActions>` y `<form.SubmitButton />` de `@bonyad/ravand/form`. Nunca enlaces manualmente campos de `@bonyad/ui` con TanStack Form.

<!-- code 2 -->

Cómo trabajan juntas estas piezas:

- **Indicadores de obligatorio**: los campos inspeccionan el esquema de Zod (`validators.onChange` o, si no existe, `onSubmit`) y marcan automáticamente las etiquetas obligatorias (pasa `required` explícitamente para sobrescribirlo, como en un `Checkbox` obligatorio).
- **Visualización de errores**: los errores aparecen cuando el usuario toca un campo o envía el formulario.
- **Cambios sin guardar**: `useLeaveGuard(form)` abre un `AlertDialog` de confirmación al navegar con el router y activa el aviso `beforeunload` del navegador mientras el formulario tenga cambios (se desactiva durante el envío y tras un envío exitoso).
- **Campos dependientes**: usa `listeners` de TanStack Form para limpiar valores dependientes y `form.Subscribe` para mostrar campos condicionalmente.
- **Botón de envío**: `form.SubmitButton` muestra un spinner y `aria-busy` durante el envío y permanece vinculado a su `<Form>` contenedor mediante el ID del formulario, incluso cuando `FormActions` lo traslada al pie de un diálogo.

## Campos de formulario disponibles

Cada campo renderiza el marcado `Field` de shadcn (`FieldLabel`, control, `FieldDescription`, `FieldError`), acepta `label`, `description` y `required`, y reenvía el resto de props a su componente de `@bonyad/ui`:

| Campo                   | Componente `@bonyad/ui`        | Valor guardado                       | Props extra destacadas                                            |
| ----------------------- | ------------------------------ | ------------------------------------ | ----------------------------------------------------------------- |
| `field.Input`           | `@bonyad/ui/input`             | `string`                             | Todas las props de `Input`                                        |
| `field.Textarea`        | `@bonyad/ui/textarea`          | `string`                             | Todas las props de `Textarea`                                     |
| `field.PasswordInput`   | `@bonyad/ui/password-input`    | `string`                             | Todas las props de `PasswordInput`                                |
| `field.NumberInput`     | `@bonyad/ui/number-input`      | `number \| undefined`                | `grouping`, `decimal`, `min`, `max`, `step`                       |
| `field.MoneyInput`      | `@bonyad/ui/money-input`       | `number \| undefined`                | `unit`, `min`, `max`, `step`                                      |
| `field.Select`          | `@bonyad/ui/select`            | `string \| undefined`                | `options`, `placeholder`, `disabled`                              |
| `field.NativeSelect`    | `@bonyad/ui/native-select`     | `string \| undefined`                | `options`, `placeholder`                                          |
| `field.Combobox`        | `@bonyad/ui/combobox`          | `string \| string[] \| undefined`    | `options`, `multiple`, `placeholder`, `disabled`                  |
| `field.AsyncCombobox`   | `@bonyad/ui/combobox`          | `string \| undefined`                | `query`, `getLabel`, `getValue`, `initialLabel`                   |
| `field.Checkbox`        | `@bonyad/ui/checkbox`          | `boolean`                            | Pasa `required` en casillas de consentimiento                     |
| `field.RadioGroup`      | `@bonyad/ui/radio-group`       | `string \| undefined`                | `options`, `disabled`, `orientation`                              |
| `field.Switch`          | `@bonyad/ui/switch`            | `boolean`                            | Todas las props de `Switch`                                       |
| `field.Slider`          | `@bonyad/ui/slider`            | `number`                             | `min`, `max`, `step`, `disabled`, `format`                        |
| `field.DatePicker`      | `@bonyad/ui/date-picker`       | `string` (ISO `"yyyy-MM-dd"` o `''`) | Calendario del locale (jalali en `fa-IR`, gregoriano en el resto) |
| `field.DateRangePicker` | `@bonyad/ui/date-range-picker` | `{ from, to? } \| undefined`         | Rango del locale (jalali en `fa-IR`, gregoriano en el resto)      |
| `field.InputOTP`        | `@bonyad/ui/input-otp`         | `string` (dígitos latinos)           | `length`, `disabled`                                              |
| `field.FileDropzone`    | `@bonyad/ui/file-dropzone`     | `File[]`                             | `dropTitle`, `accept`, `multiple`                                 |

En `Select`, `NativeSelect`, `Combobox` y `RadioGroup`, `options` es un `Record<string, string>` que mapea valores a etiquetas.

### Opciones buscadas en el servidor (`AsyncCombobox`)

Usa `field.AsyncCombobox` cuando las opciones provienen de un endpoint de búsqueda. La escritura aplica un debounce de 300 ms y las opciones anteriores permanecen visibles mientras llegan las nuevas:

<!-- code 3 -->

Pasa `initialLabel` en los formularios de edición para que el ID existente muestre su etiqueta antes de que el usuario escriba una búsqueda. Consulta la [referencia de campos de formulario](/docs/ravand/fields) para ver todas las props.

## Campos de array y subformularios divididos

Separa secciones repetitivas con `withForm` y `mode="array"` de TanStack Form:

<!-- code 4 -->

## Errores del servidor y respuesta de mutaciones

No envuelvas `save.mutateAsync(...)` en un `try/catch` ni llames a `toast.success` dentro de `onSubmit`:

1. Si tiene éxito, `createQueryClient` lee `meta.successMessage` y `meta.invalidates` de la mutación para mostrar el toast y refrescar las queries.
2. Si falla, `<Form>` captura la promesa rechazada, llama a `markErrorHandled(error)` (evitando un toast duplicado de `createQueryClient`) y pasa el error a tu `ErrorsAdapter`:
   - Si `errors.toFieldErrors(error)` devuelve un mapa (por ejemplo `{ 'items[0].qty': 'موجودی کافی نیست' }`), cada mensaje llega directamente al campo correspondiente y desaparece al editarlo.
   - En caso contrario, `errors.toMessage(error)` se muestra dentro de un `Alert` destructivo en la parte superior del formulario.

## Campos de formulario personalizados

Construye campos propios del proyecto con `useFieldProps()` y `@bonyad/ui/field`, y regístralos una sola vez con `ravandForm.extendForm`:

<!-- code 5 -->

<!-- code 6 -->

## Reutiliza un formulario en una página y en un diálogo

Como `OrderForm` renderiza únicamente el formulario, una página de ruta lo envuelve en `PageLayout` mientras que un modal envuelve exactamente el mismo componente en `FormDialog`:

<!-- code 7 -->

<!-- code 8 -->

Ábrelo desde cualquier botón o manejador de eventos con `showModal`:

<!-- code 9 -->

`FormDialog` renderiza un `@bonyad/ui/dialog` en escritorio y un `@bonyad/ui/drawer` en móvil. Añade automáticamente un botón de cancelar en el pie y traslada `<FormActions>` a ese pie mediante portal, así que omite `onCancel` cuando renderices un formulario dentro de `FormDialog`. Cada llamada a `showModal` monta una instancia nueva del formulario una vez terminada la animación de cierre anterior.

Consulta la [receta de formulario](/docs/recipes/form) para ver los archivos completos de página y diálogo.

## Confirmaciones y modales personalizados

### `ConfirmButton`

Usa `ConfirmButton` cuando un botón deba pedir confirmación antes de ejecutar una acción asíncrona. Renderiza un `AlertDialog` de shadcn, impide cerrarlo mientras `onConfirm` está en curso, muestra un spinner, presenta los errores dentro del diálogo (marcándolos como gestionados para que `createQueryClient` no muestre un segundo toast) y se cierra al completarse:

<!-- code 10 -->

Pasa `details` para mostrar contenido adicional (como una lista de elementos seleccionados en una eliminación masiva) debajo de la descripción.

### `showConfirm`

Para hacer una pregunta de sí/no desde código imperativo (como un guard de navegación o un manejador propio), espera el resultado de `showConfirm(...)`:

<!-- code 11 -->

### Modales personalizados con `modalDialogProps`

Para cualquier `Dialog`, `AlertDialog`, `Sheet` o `Drawer` de shadcn abierto mediante `showModal(Modal, props)`, aplica mediante spread `modalDialogProps(useModal())`. Conecta `open`, `onOpenChange` (`modal.hide()`) y `onOpenChangeComplete` (`modal.remove()`):

<!-- code 12 -->

Llama a `modal.resolve(value)` antes de `modal.hide()` cuando quien abre el modal necesite recibir un valor devuelto por `await showModal(MyModal, props)`. Consulta la [referencia de Form](/docs/ravand/form) y la [referencia de Dialog](/docs/ravand/dialog) para ver las firmas completas.
