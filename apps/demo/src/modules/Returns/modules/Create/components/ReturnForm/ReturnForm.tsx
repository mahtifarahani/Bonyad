import { useEffect, useMemo, useRef, useState } from 'react'

import {
  Form,
  FormActions,
  useAppForm,
  useLeaveGuard,
} from '@bonyad/ravand/form'
import { Button } from '@bonyad/ui/button'
import { FieldGroup } from '@bonyad/ui/field'
import { useLocale } from '@bonyad/ui/locale'
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperPanel,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@bonyad/ui/stepper'
import { useStore } from '@tanstack/react-form'
import { useMutation, useQuery } from '@tanstack/react-query'

import { orderQuery } from '@/modules/Orders/api'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { createReturn, returnableOrdersQuery } from '../../../../api'
import { RETURN_REASON_LABELS } from '../../../../constants'
import { getReturnsMessages } from '../../../../messages'
import {
  createReturnFormSchema,
  emptyReturnForm,
  RETURN_STEP_FIELDS,
  RETURN_STEPS,
  type ReturnFormValues,
  type ReturnStep,
} from '../../schemas'
import type { ReturnRequest } from '../../../../types'

interface ReturnFormProps {
  onSuccess: (created: ReturnRequest) => void
}

/** The first step with a field that `test` finds. */
const stepWith = (test: (name: keyof ReturnFormValues) => boolean) =>
  RETURN_STEPS.find((key) => RETURN_STEP_FIELDS[key].some(test))

/** Registers a return in three steps: one form and one schema, with a step's fields on the page. */
export function ReturnForm({ onSuccess }: ReturnFormProps) {
  const { locale } = useDemoLocale()
  const { formatNumber } = useLocale()
  const t = getReturnsMessages(locale).form
  const schema = useMemo(() => createReturnFormSchema(locale), [locale])
  const create = useMutation(createReturn())
  const [step, setStep] = useState<ReturnStep>('order')
  const index = RETURN_STEPS.indexOf(step)

  const form = useAppForm({
    defaultValues: emptyReturnForm,
    validators: { onChange: schema },
    onSubmit: async ({ value }) => {
      onSuccess(await create.mutateAsync(schema.parse(value)))
    },
    // Ctrl+S before the last step: open the first step that isn't finished.
    onSubmitInvalid: ({ formApi }) => {
      const failed = stepWith(
        (name) => !!formApi.getFieldMeta(name)?.errors.length,
      )
      if (failed) setStep(failed)
    },
  })
  useLeaveGuard(form)

  // A server error may belong to an earlier step: open that step.
  const serverStep = useStore(form.store, ({ fieldMeta }) =>
    stepWith((name) => !!fieldMeta[name]?.errorMap.onServer),
  )
  const [openedFor, setOpenedFor] = useState(serverStep)
  if (serverStep !== openedFor) {
    setOpenedFor(serverStep)
    if (serverStep) setStep(serverStep)
  }

  // The buttons change with the step, so the focus moves to the step's own content.
  const content = useRef<HTMLDivElement>(null)
  const shown = useRef(step)
  useEffect(() => {
    if (shown.current !== step) content.current?.focus()
    shown.current = step
  }, [step])

  /** Checks this step's fields only (and shows their errors), then opens the next step. */
  const next = async () => {
    const names = RETURN_STEP_FIELDS[step]
    await Promise.all(names.map((name) => form.validateField(name, 'change')))
    // Read the errors here: `validateField` doesn't return those of the form's own schema.
    if (names.some((name) => form.getFieldMeta(name)?.errors.length)) {
      content.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus()
    } else setStep(RETURN_STEPS[index + 1])
  }

  const orderId = useStore(form.store, (state) => state.values.orderId)
  const productId = useStore(form.store, (state) => state.values.productId)
  const order = useQuery({ ...orderQuery(orderId), enabled: !!orderId })
  const items = order.data?.items ?? []
  const maxQty = items.find((item) => item.productId === productId)?.qty

  return (
    <Form form={form}>
      <Stepper
        aria-label={t.stepsLabel}
        value={step}
        onValueChange={(value) => setStep(value as ReturnStep)}
      >
        <StepperList>
          {RETURN_STEPS.map((key, i) => (
            // Back to a finished step by a click; forward only with «next», which checks the fields.
            <StepperItem
              key={key}
              value={key}
              completed={i < index}
              disabled={i > index}
            >
              <StepperTrigger>
                <StepperIndicator>{i + 1}</StepperIndicator>
              </StepperTrigger>
              <StepperTitle>{t.steps[key]}</StepperTitle>
              {i < RETURN_STEPS.length - 1 && <StepperSeparator />}
            </StepperItem>
          ))}
        </StepperList>

        <div ref={content} tabIndex={-1} className="outline-none">
          <StepperPanel value="order">
            <form.AppField
              name="orderId"
              listeners={{
                // Another order has other items.
                onChange: () => form.resetField('productId'),
              }}
            >
              {(field) => (
                <field.AsyncCombobox
                  label={t.order}
                  placeholder={t.orderPlaceholder}
                  query={returnableOrdersQuery}
                  getLabel={(item) =>
                    `${item.code} · ${locale === 'en' ? item.customerEn : item.customer}`
                  }
                  getValue={(item) => item.id}
                  initialLabel={
                    order.data &&
                    `${order.data.code} · ${locale === 'en' ? order.data.customerEn : order.data.customer}`
                  }
                />
              )}
            </form.AppField>
          </StepperPanel>

          <StepperPanel value="item">
            <FieldGroup>
              <form.AppField name="productId">
                {(field) => (
                  <field.Select
                    label={t.product}
                    placeholder={t.productPlaceholder}
                    options={items.map((item) => ({
                      value: item.productId,
                      label: locale === 'en' ? item.nameEn : item.name,
                    }))}
                  />
                )}
              </form.AppField>
              <form.AppField name="qty">
                {(field) => (
                  <field.NumberInput
                    label={t.qty}
                    min={1}
                    max={maxQty}
                    description={maxQty && t.qtyMax(formatNumber(maxQty))}
                  />
                )}
              </form.AppField>
            </FieldGroup>
          </StepperPanel>

          <StepperPanel value="reason">
            <FieldGroup>
              <form.AppField name="reasonCategory">
                {(field) => (
                  <field.Select
                    label={t.category}
                    placeholder={t.categoryPlaceholder}
                    options={RETURN_REASON_LABELS[locale]}
                  />
                )}
              </form.AppField>
              <form.AppField name="reason">
                {(field) => <field.Textarea label={t.reason} rows={4} />}
              </form.AppField>
            </FieldGroup>
          </StepperPanel>
        </div>
      </Stepper>

      <FormActions>
        {index > 0 && (
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep(RETURN_STEPS[index - 1])}
          >
            {t.back}
          </Button>
        )}
        {index < RETURN_STEPS.length - 1 ? (
          <Button type="button" onClick={() => void next()}>
            {t.next}
          </Button>
        ) : (
          <form.SubmitButton>{t.submit}</form.SubmitButton>
        )}
      </FormActions>
    </Form>
  )
}
