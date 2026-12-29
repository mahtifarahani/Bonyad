import { useEffect, useSyncExternalStore } from 'react'
import { Button, buttonVariants } from '@bonyad/ui/button'
import { Toaster } from '@bonyad/ui/sonner'
import { IconStar } from '@tabler/icons-react'
import { toast } from 'sonner'

import { GITHUB_URL } from '../content/copy'
import { useI18n } from '../i18n/context'

const id = 'bonyad-github-star'
const week = 7 * 24 * 60 * 60 * 1000
const subscribe = () => () => {}
const getClient = () => true
const getServer = () => false

export function GitHubStarToast() {
  const {
    copy: { starPrompt },
    dark,
  } = useI18n()
  const mounted = useSyncExternalStore(subscribe, getClient, getServer)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem(id)
        if (saved === 'opened' || Number(saved) > Date.now()) return
        // Swiping away or letting the toast expire also counts as “later”.
        localStorage.setItem(id, String(Date.now() + week))
      } catch {
        // Skip the prompt if we cannot remember the visitor's choice.
        return
      }

      toast(
        <div className="space-y-2 text-start">
          <p className="text-sm font-semibold">{starPrompt.title}</p>
          <div className="flex flex-wrap items-center gap-1">
            <a
              className={buttonVariants({ size: 'sm' })}
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                toast.dismiss(id)
                try {
                  localStorage.setItem(id, 'opened')
                } catch {
                  // The link still works if storage was disabled.
                }
              }}
            >
              <IconStar data-icon="inline-start" />
              {starPrompt.action}
            </a>
            <Button size="sm" variant="ghost" onClick={() => toast.dismiss(id)}>
              {starPrompt.later}
            </Button>
          </div>
        </div>,
        { id, duration: 20_000 },
      )
    }, 15_000)

    return () => {
      window.clearTimeout(timer)
      toast.dismiss(id)
    }
  }, [starPrompt])

  if (!mounted) return null

  return <Toaster theme={dark ? 'dark' : 'light'} position="bottom-center" />
}
