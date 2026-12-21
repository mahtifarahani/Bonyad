import { useEffect, useId, useState } from 'react'
import { IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react'
import { tx } from '@/lib/i18n'

// Soft mirrored fan of curves inspired by Bonyad's landing hero.
// The center mask leaves the headline and composer clear across viewports.
const lines = Array.from({ length: 56 }, (_, index) => {
  const t = index / 55
  return (
    <path
      key={index}
      d={`M-140 ${40 + t * 455}
        C${190 - t * 40} ${45 + t * 260}
         ${115 + t * 210} ${498 - t * 325}
         ${405 + t * 58} ${480 + t * 4}
        S720 526 790 580`}
    />
  )
})

export function StartWaves() {
  const id = useId()
  const gradientId = `${id}-filament`
  const ribbonId = `${id}-ribbon`
  const [preference] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)'),
  )
  const [motion, setMotion] = useState<'still' | 'running' | 'paused'>(() =>
    preference.matches ? 'still' : 'running',
  )

  useEffect(() => {
    function onChange() {
      setMotion(preference.matches ? 'still' : 'running')
    }
    preference.addEventListener('change', onChange)
    return () => preference.removeEventListener('change', onChange)
  }, [preference])

  const paused = motion !== 'running'
  const label = paused
    ? tx('ادامهٔ حرکت موج‌ها', 'Resume the waves')
    : tx('توقف حرکت موج‌ها', 'Pause the waves')

  return (
    <>
      <svg
        viewBox="0 0 1440 640"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="sketch-waves"
        data-motion={motion}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0.79" y2="0.65">
            <stop stopColor="currentColor" stopOpacity=".08" />
            <stop offset=".43" stopColor="currentColor" stopOpacity=".52" />
            <stop offset=".65" stopColor="currentColor" stopOpacity=".14" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <g id={ribbonId} stroke={`url(#${gradientId})`} strokeWidth=".9">
            {lines}
          </g>
        </defs>
        <g className="sketch-wave">
          <use href={`#${ribbonId}`} />
        </g>
        <g transform="translate(1440) scale(-1 1)">
          <g className="sketch-wave">
            <use href={`#${ribbonId}`} />
          </g>
        </g>
      </svg>
      {motion !== 'still' && (
        <button
          type="button"
          className="sketch-motion-control"
          aria-label={label}
          title={label}
          onClick={() => setMotion(paused ? 'running' : 'paused')}
        >
          {paused ? (
            <IconPlayerPlay size={14} aria-hidden="true" />
          ) : (
            <IconPlayerPause size={14} aria-hidden="true" />
          )}
        </button>
      )}
    </>
  )
}
