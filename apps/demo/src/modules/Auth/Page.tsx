import { useEffect, useState } from 'react'

import { ThemeToggle, useRavandStrings } from '@bonyad/ravand/app'
import { Form, useAppForm } from '@bonyad/ravand/form'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { FieldGroup } from '@bonyad/ui/field'
import { Separator } from '@bonyad/ui/separator'
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconInfoCircle,
  IconLanguage,
  IconRefresh,
  IconShieldLock,
} from '@tabler/icons-react'
import { getRouteApi, useRouter } from '@tanstack/react-router'

import { DEMO_USERS, type DemoRole, signIn } from '@/modules/Panel/auth'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { getAuthMessages } from './messages'
import { createCredentialsSchema, createOtpSchema } from './schemas'
import { resolveSafeRedirect } from './utils/safeRedirect'

const route = getRouteApi('/login/')

const RESEND_SECONDS = 30
const DEMO_ROLE_ORDER: readonly DemoRole[] = ['manager', 'admin', 'viewer']

function roleForEmail(email: string): DemoRole {
  const normalized = email.trim().toLowerCase()
  if (normalized === DEMO_USERS.admin.email) return 'admin'
  if (normalized === DEMO_USERS.viewer.email) return 'viewer'
  return 'manager'
}

/** Two-step demo sign-in (credentials → OTP with resend countdown) + one-press demo role sign-in. */
export function AuthPage() {
  const { locale, isRtl, toggleLocale } = useDemoLocale()
  const strings = useRavandStrings()
  const t = getAuthMessages(locale)
  const search = route.useSearch()
  const router = useRouter()

  const [step, setStep] = useState<'credentials' | 'otp'>('credentials')
  const [email, setEmail] = useState(DEMO_USERS.manager.email)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [resent, setResent] = useState(false)

  useEffect(() => {
    if (step !== 'otp' || secondsLeft <= 0) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [step, secondsLeft])

  const completeSignIn = (role: DemoRole) => {
    signIn(role)
    const target = resolveSafeRedirect(search.redirect)
    void router.navigate({ href: target, replace: true })
  }

  const credentialsSchema = createCredentialsSchema(locale)
  const credentialsForm = useAppForm({
    defaultValues: {
      email,
      password: '',
    },
    validators: { onChange: credentialsSchema },
    onSubmit: ({ value }) => {
      const parsed = credentialsSchema.parse(value)
      setEmail(parsed.email)
      setStep('otp')
      setSecondsLeft(RESEND_SECONDS)
      setResent(false)
    },
  })

  const otpSchema = createOtpSchema(locale)
  const otpForm = useAppForm({
    defaultValues: { code: '' },
    validators: { onChange: otpSchema },
    onSubmit: ({ value }) => {
      otpSchema.parse(value)
      completeSignIn(roleForEmail(email))
    },
  })

  const BackIcon = isRtl ? IconArrowRight : IconArrowLeft

  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-2">
      {/* Desktop brand showcase */}
      <aside className="hidden flex-col justify-between border-e bg-gradient-to-br from-primary/10 via-muted/40 to-background p-10 lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <IconShieldLock className="size-5" aria-hidden />
          </div>
          <span className="font-heading text-xl font-bold text-foreground">
            {t.brandName}
          </span>
        </div>

        <div className="flex max-w-md flex-col gap-6">
          <p className="font-heading text-3xl leading-snug font-bold tracking-tight text-foreground">
            {t.brandTagline}
          </p>
          <ul className="flex flex-col gap-4">
            {t.highlights.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary"
                >
                  <IconCheck className="size-3.5" />
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-semibold text-foreground">
                    {item.title}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p dir="ltr" className="text-xs text-muted-foreground">
          @bonyad/ui · @bonyad/ravand
        </p>
      </aside>

      {/* Sign-in workspace */}
      <div className="flex flex-col">
        <header className="flex items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2 lg:invisible">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <IconShieldLock className="size-4" aria-hidden />
            </div>
            <span className="font-heading font-semibold">{t.brandName}</span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-9 gap-1.5"
              onClick={toggleLocale}
              aria-label={t.switchLang}
            >
              <IconLanguage className="size-4" aria-hidden />
              <span className="text-xs font-medium">
                {locale === 'fa' ? 'English' : 'فارسی'}
              </span>
            </Button>
            <ThemeToggle size="icon-sm" className="size-9" />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-6 sm:px-6">
          <div className="flex w-full max-w-md flex-col gap-5">
            <div className="flex flex-col gap-1.5 text-center sm:text-start">
              <h1 className="font-heading text-2xl font-bold tracking-tight">
                {step === 'credentials' ? t.heading : t.otpHeading}
              </h1>
              <p className="text-sm text-muted-foreground">
                {step === 'credentials' ? t.subheading : t.otpSubheading(email)}
              </p>
            </div>

            <Alert color="info">
              <IconInfoCircle />
              <AlertTitle>{t.demoNoticeTitle}</AlertTitle>
              <AlertDescription>{t.demoNoticeBody}</AlertDescription>
            </Alert>

            <Card>
              <CardHeader className="sr-only">
                <CardTitle>
                  {step === 'credentials' ? t.heading : t.otpHeading}
                </CardTitle>
                <CardDescription>{t.demoNoticeBody}</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {step === 'credentials' ? (
                  <Form form={credentialsForm} className="flex flex-col gap-5">
                    <FieldGroup>
                      <credentialsForm.AppField name="email">
                        {(field) => (
                          <field.Input
                            label={t.emailLabel}
                            type="email"
                            dir="ltr"
                            autoComplete="username"
                            placeholder={t.emailPlaceholder}
                            required
                          />
                        )}
                      </credentialsForm.AppField>
                      <credentialsForm.AppField name="password">
                        {(field) => (
                          <field.PasswordInput
                            label={t.passwordLabel}
                            autoComplete="current-password"
                            placeholder={t.passwordPlaceholder}
                            required
                          />
                        )}
                      </credentialsForm.AppField>
                    </FieldGroup>
                    <credentialsForm.SubmitButton className="w-full">
                      {t.continue}
                    </credentialsForm.SubmitButton>
                  </Form>
                ) : (
                  <Form form={otpForm} className="flex flex-col gap-5">
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2 text-xs">
                      <span dir="ltr" className="truncate font-medium">
                        {email}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => {
                          setStep('credentials')
                          otpForm.reset()
                        }}
                      >
                        <BackIcon data-icon="inline-start" />
                        {t.changeEmail}
                      </Button>
                    </div>

                    <otpForm.AppField name="code">
                      {(field) => (
                        <field.InputOTP
                          label={t.otpLabel}
                          description={t.otpHelp}
                          length={6}
                          onComplete={(_code, formEl) =>
                            formEl?.requestSubmit()
                          }
                          required
                        />
                      )}
                    </otpForm.AppField>

                    <div className="flex items-center justify-between gap-2 text-xs">
                      {secondsLeft > 0 ? (
                        <span className="text-muted-foreground tabular-nums">
                          {t.resendIn(strings.formatNumber(secondsLeft))}
                        </span>
                      ) : (
                        <Button
                          type="button"
                          variant="link"
                          size="xs"
                          className="h-auto p-0"
                          onClick={() => {
                            setSecondsLeft(RESEND_SECONDS)
                            setResent(true)
                          }}
                        >
                          <IconRefresh data-icon="inline-start" />
                          {t.resendNow}
                        </Button>
                      )}
                      {resent && (
                        <output className="text-success">
                          {t.resentNotice}
                        </output>
                      )}
                    </div>

                    <otpForm.SubmitButton className="w-full">
                      {t.verify}
                    </otpForm.SubmitButton>
                  </Form>
                )}

                <div className="my-6 flex items-center gap-3">
                  <Separator className="flex-1" />
                  <span className="text-xs text-muted-foreground">
                    {t.quickDivider}
                  </span>
                  <Separator className="flex-1" />
                </div>

                <div className="flex flex-col gap-2">
                  {DEMO_ROLE_ORDER.map((role) => {
                    const user = DEMO_USERS[role]
                    const name = locale === 'en' ? user.nameEn : user.nameFa
                    const roleLabel =
                      locale === 'en' ? user.roleEn : user.roleFa
                    return (
                      <Button
                        key={role}
                        type="button"
                        variant="outline"
                        className="h-auto justify-between px-3 py-2.5 text-start"
                        onClick={() => completeSignIn(role)}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Avatar size="sm">
                            <AvatarFallback>{user.initials}</AvatarFallback>
                          </Avatar>
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate text-sm font-medium text-foreground">
                              {name}
                            </span>
                            <span
                              dir="ltr"
                              className="truncate text-xs font-normal text-muted-foreground"
                            >
                              {user.email}
                            </span>
                          </span>
                        </span>
                        <Badge
                          variant="secondary"
                          color={
                            role === 'admin'
                              ? 'primary'
                              : role === 'manager'
                                ? 'info'
                                : undefined
                          }
                        >
                          {roleLabel}
                        </Badge>
                      </Button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
