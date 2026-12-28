import { createAgent } from '@ui-sdk/react/agent'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { DirectionProvider } from '@/components/bonyad/direction'
import { renderPersian } from '@/test/persian'

import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from './stepper'

const steps = [
  { value: 'upload', title: 'بارگذاری فایل', description: 'انتخاب فایل اکسل' },
  { value: 'map', title: 'تطبیق ستون‌ها', description: 'انتخاب فیلدها' },
  { value: 'review', title: 'بررسی و تأیید', description: 'تأیید ردیف‌ها' },
]

describe('Stepper', () => {
  it('renders Persian digits, localized default buttons, and advances steps', async () => {
    const onValueChange = vi.fn<(value: string | null) => void>()
    renderPersian(
      <Stepper aria-label="درون‌ریزی" onValueChange={onValueChange}>
        <StepperList>
          {steps.map((step, index) => (
            <StepperItem key={step.value} value={step.value}>
              <StepperTrigger>
                <StepperIndicator>{index + 1}</StepperIndicator>
              </StepperTrigger>
              <StepperTitle>{step.title}</StepperTitle>
              <StepperDescription>{step.description}</StepperDescription>
              {index < steps.length - 1 && <StepperSeparator />}
            </StepperItem>
          ))}
        </StepperList>
        {steps.map((step) => (
          <StepperPanel key={step.value} value={step.value}>
            محتوای {step.title}
          </StepperPanel>
        ))}
        <StepperPrevious />
        <StepperNext />
      </Stepper>,
    )

    expect(screen.getByText('۱')).toBeDefined()
    expect(screen.getByText('۲')).toBeDefined()
    expect(screen.getByText('۳')).toBeDefined()
    expect(screen.getByText('محتوای بارگذاری فایل')).toBeDefined()

    const prev = screen.getByRole('button', { name: 'قبلی' })
    const next = screen.getByRole('button', { name: 'بعدی' })
    expect(prev.getAttribute('aria-disabled')).toBe('true')

    await userEvent.click(next)
    expect(onValueChange).toHaveBeenLastCalledWith('map', expect.anything())
    expect(screen.getByText('محتوای تطبیق ستون‌ها')).toBeDefined()
    expect(
      screen
        .getByRole('button', { name: 'تطبیق ستون‌ها' })
        .getAttribute('aria-current'),
    ).toBe('step')
  })

  it('supports controlled value, error state, disabled steps, and keyboard navigation', async () => {
    function Controlled() {
      const [step, setStep] = useState<string | null>('map')
      return (
        <DirectionProvider direction="ltr">
          <Stepper
            aria-label="Checkout"
            linear={false}
            value={step}
            onValueChange={(next) => setStep(next)}
          >
            <StepperList>
              <StepperItem value="upload" completed>
                <StepperTrigger>
                  <StepperIndicator>{1}</StepperIndicator>
                </StepperTrigger>
                <StepperTitle>Upload</StepperTitle>
                <StepperSeparator />
              </StepperItem>
              <StepperItem value="map" error>
                <StepperTrigger>
                  <StepperIndicator>{2}</StepperIndicator>
                </StepperTrigger>
                <StepperTitle>Map</StepperTitle>
                <StepperSeparator />
              </StepperItem>
              <StepperItem value="review" disabled>
                <StepperTrigger>
                  <StepperIndicator>{3}</StepperIndicator>
                </StepperTrigger>
                <StepperTitle>Review</StepperTitle>
              </StepperItem>
            </StepperList>
            <StepperPanel value="upload">Upload panel</StepperPanel>
            <StepperPanel value="map">Map panel</StepperPanel>
            <StepperPanel value="review">Review panel</StepperPanel>
          </Stepper>
        </DirectionProvider>
      )
    }

    render(<Controlled />)
    const mapButton = screen.getByRole('button', { name: 'Map' })
    expect(mapButton.hasAttribute('data-error')).toBe(true)
    expect(
      screen
        .getByRole('button', { name: 'Review' })
        .getAttribute('aria-disabled'),
    ).toBe('true')

    mapButton.focus()
    await userEvent.keyboard('{ArrowLeft}{Enter}')
    expect(screen.getByText('Upload panel')).toBeDefined()
  })

  it('takes a title inside the trigger, and names it by what it shows', () => {
    renderPersian(
      <Stepper aria-label="رزرو">
        <StepperList>
          <StepperItem value="dates">
            <StepperTrigger>
              <StepperIndicator>{1}</StepperIndicator>
              <StepperTitle>تاریخ سفر</StepperTitle>
            </StepperTrigger>
          </StepperItem>
        </StepperList>
      </Stepper>,
    )
    const trigger = screen.getByRole('button', { name: /۱.*تاریخ سفر/ })
    expect(trigger.hasAttribute('aria-labelledby')).toBe(false)
  })

  it('is visible and controllable through the UI SDK agent bridge', async () => {
    const agent = createAgent()
    renderPersian(
      <Stepper aria-label="ثبت سفارش" linear={false} defaultValue="upload">
        <StepperList>
          {steps.map((step, index) => (
            <StepperItem key={step.value} value={step.value}>
              <StepperTrigger>
                <StepperIndicator>{index + 1}</StepperIndicator>
              </StepperTrigger>
              <StepperTitle>{step.title}</StepperTitle>
            </StepperItem>
          ))}
        </StepperList>
        {steps.map((step) => (
          <StepperPanel key={step.value} value={step.value}>
            {step.title}
          </StepperPanel>
        ))}
      </Stepper>,
    )

    const snapshot = agent.snapshot()
    const entry = snapshot.find((c) => c.label === 'ثبت سفارش')
    expect(entry).toBeDefined()
    expect(entry?.value).toBe('upload')

    await act(async () => {
      const res = await agent.act({
        steps: [{ ref: 'ثبت سفارش', action: 'setValue', args: ['review'] }],
      })
      expect(res.ok).toBe(true)
    })
    expect(
      screen
        .getByRole('button', { name: 'بررسی و تأیید' })
        .getAttribute('aria-current'),
    ).toBe('step')
  })

  it('does not double-fade muted upcoming step indicators when disabled', () => {
    const { container } = renderPersian(
      <Stepper aria-label="درون‌ریزی">
        <StepperList>
          <StepperItem value="a">
            <StepperTrigger>
              <StepperIndicator>{1}</StepperIndicator>
            </StepperTrigger>
            <StepperTitle>الف</StepperTitle>
          </StepperItem>
          <StepperItem value="b" disabled>
            <StepperTrigger>
              <StepperIndicator>{2}</StepperIndicator>
            </StepperTrigger>
            <StepperTitle>ب</StepperTitle>
          </StepperItem>
        </StepperList>
      </Stepper>,
    )
    const indicators = container.querySelectorAll(
      '[data-slot="stepper-indicator"]',
    )
    expect(indicators[1]?.className).not.toContain('data-[disabled]:opacity-50')
  })
})
