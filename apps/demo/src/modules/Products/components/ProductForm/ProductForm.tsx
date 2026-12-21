import { useRavandStrings } from '@bonyad/ravand/app'
import {
  Form,
  FormActions,
  useAppForm,
  useLeaveGuard,
} from '@bonyad/ravand/form'
import { FieldGroup } from '@bonyad/ui/field'
import { useMutation } from '@tanstack/react-query'
import type { z } from 'zod'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { saveProduct } from '../../api'
import { PRODUCT_CATEGORY_LABELS, PRODUCT_STATUS_LABELS } from '../../constants'
import { productMessages } from '../../messages'
import { createProductFormSchema } from '../../schemas'
import type { Product } from '../../types'

type ProductFormValues = Omit<
  z.input<ReturnType<typeof createProductFormSchema>>,
  'price' | 'stock'
> & {
  price: number | undefined
  stock: number | null
}

export function ProductForm({
  product,
  onSuccess,
}: {
  product?: Product
  onSuccess: () => void
}) {
  const { locale } = useDemoLocale()
  const { formatNumber } = useRavandStrings()
  const t = productMessages[locale]
  const schema = createProductFormSchema(locale)
  const save = useMutation(saveProduct(product?.id))
  const defaultValues: ProductFormValues = {
    sku: product?.sku ?? '',
    name: product?.name ?? '',
    nameEn: product?.nameEn ?? '',
    price: product?.price,
    stock: product?.stock ?? null,
    category: product?.category ?? 'books',
    status: product?.status ?? 'draft',
    featured: product?.featured ?? false,
    rating: product?.rating ?? 3,
    description: product?.description ?? '',
    descriptionEn: product?.descriptionEn ?? '',
    files: [],
  }
  const form = useAppForm({
    defaultValues,
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      const { files: _files, ...input } = schema.parse(value)
      await save.mutateAsync(input)
      onSuccess()
    },
  })
  useLeaveGuard(form)

  return (
    <Form form={form} className="flex flex-col gap-6">
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <form.AppField name="sku">
          {(field) => <field.Input label={t.sku} dir="ltr" required />}
        </form.AppField>
        <form.AppField name="category">
          {(field) => (
            <field.Select
              label={t.category}
              options={PRODUCT_CATEGORY_LABELS[locale]}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="name">
          {(field) => <field.Input label={t.nameFa} dir="rtl" required />}
        </form.AppField>
        <form.AppField name="nameEn">
          {(field) => <field.Input label={t.nameEn} dir="ltr" required />}
        </form.AppField>
        <form.AppField name="price">
          {(field) => (
            <field.MoneyInput
              label={t.price}
              locale={locale}
              unit={t.toman}
              min={0}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="stock">
          {(field) => (
            <field.NumberInput
              label={t.stock}
              locale={locale}
              min={0}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="status">
          {(field) => (
            <field.Select
              label={t.status}
              options={PRODUCT_STATUS_LABELS[locale]}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="rating">
          {(field) => (
            <field.Slider
              label={t.rating}
              min={1}
              max={5}
              step={0.1}
              format={formatNumber}
            />
          )}
        </form.AppField>
        <form.AppField name="description">
          {(field) => <field.Textarea label={t.descriptionFa} dir="rtl" />}
        </form.AppField>
        <form.AppField name="descriptionEn">
          {(field) => <field.Textarea label={t.descriptionEn} dir="ltr" />}
        </form.AppField>
      </FieldGroup>
      <form.AppField name="featured">
        {(field) => <field.Switch label={t.featured} />}
      </form.AppField>
      <form.AppField name="files">
        {(field) => (
          <field.FileDropzone
            label={t.photo}
            dropTitle={t.drop}
            description={t.photoHelp}
            buttonLabel={t.choose}
            removeLabel={(file) => t.removeFile(file.name)}
            className="[&_[data-slot=empty-description]]:hidden"
            formatSize={(bytes) =>
              t.size(formatNumber(Math.max(1, Math.round(bytes / 1024))))
            }
            accept="image/*"
          />
        )}
      </form.AppField>
      <FormActions>
        <form.SubmitButton />
      </FormActions>
    </Form>
  )
}
