import { useState } from 'react'

import { useRavandStrings } from '@bonyad/ravand/app'
import {
  Form,
  FormActions,
  useAppForm,
  useLeaveGuard,
} from '@bonyad/ravand/form'
import { FieldGroup } from '@bonyad/ui/field'
import { cropImage, type ImageCrop } from '@bonyad/ui/image-cropper'
import { useMutation, useQuery } from '@tanstack/react-query'
import type { z } from 'zod'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { productTagsQuery, saveProduct } from '../../api'
import { PRODUCT_CATEGORY_LABELS, PRODUCT_STATUS_LABELS } from '../../constants'
import { productMessages } from '../../messages'
import {
  createProductFormSchema,
  MAX_PRODUCT_TAGS,
  toProductTags,
} from '../../schemas'
import type { Product } from '../../types'
import { toDataUrl } from '../../utils/toDataUrl'
import { ProductPhotoCropper } from '../ProductPhotoCropper'

type ProductFormValues = Omit<
  z.input<ReturnType<typeof createProductFormSchema>>,
  'price' | 'stock'
> & {
  price: number | undefined
  stock: number | undefined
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
  const tags = useQuery(productTagsQuery())
  const [crop, setCrop] = useState<ImageCrop>()
  const save = useMutation(saveProduct(product?.id))
  const defaultValues: ProductFormValues = {
    sku: product?.sku ?? '',
    name: product?.name ?? '',
    nameEn: product?.nameEn ?? '',
    price: product?.price,
    stock: product?.stock,
    category: product?.category ?? 'books',
    status: product?.status ?? 'draft',
    featured: product?.featured ?? false,
    rating: product?.rating ?? 3,
    description: product?.description ?? '',
    descriptionEn: product?.descriptionEn ?? '',
    tags: product?.tags.map((tag) => tag[locale]) ?? [],
    files: [],
  }
  const form = useAppForm({
    defaultValues,
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      const { files, tags: texts, ...input } = schema.parse(value)
      const file = files?.[0]
      // The mock API keeps the photo in JSON; a real one takes the file as `FormData`.
      const photo =
        file && crop
          ? await toDataUrl(await cropImage(file, crop, { width: 640 }))
          : undefined
      await save.mutateAsync({
        ...input,
        tags: toProductTags(texts, [
          ...(product?.tags ?? []),
          ...(tags.data ?? []),
        ]),
        photo,
      })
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
            <field.MoneyInput label={t.price} unit={t.toman} min={0} required />
          )}
        </form.AppField>
        <form.AppField name="stock">
          {(field) => <field.NumberInput label={t.stock} min={0} required />}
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
      <form.AppField name="tags">
        {(field) => (
          <field.TokenInput
            label={t.tags}
            description={t.tagsHelp}
            max={MAX_PRODUCT_TAGS}
            suggestions={tags.data?.map((tag) => tag[locale]) ?? []}
          />
        )}
      </form.AppField>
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
      <form.Subscribe selector={(state) => state.values.files?.[0]}>
        {(file) =>
          file?.type.startsWith('image/') && (
            <ProductPhotoCropper file={file} onCropChange={setCrop} />
          )
        }
      </form.Subscribe>
      <FormActions>
        <form.SubmitButton />
      </FormActions>
    </Form>
  )
}
