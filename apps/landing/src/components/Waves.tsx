import { useEffect, useState } from 'react'
import { IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react'

import { useI18n } from '../i18n/context'

// A single fan of curves drawn in both directions. The paths converge behind
// the demo, leaving the headline clear as the viewport narrows.
const lines = Array.from({ length: 64 }, (_, index) => {
  const t = index / 63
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

const REDUCED = '(prefers-reduced-motion: reduce)'

export function Waves() {
  const { copy } = useI18n()
  // Start in 'auto' so hydration matches the prerendered HTML; CSS still honors
  // prefers-reduced-motion before JS runs, and the effect syncs the toggle state.
  const [motion, setMotion] = useState<'auto' | 'still' | 'running' | 'paused'>(
    'auto',
  )
  useEffect(() => {
    const preference = window.matchMedia(REDUCED)
    function onChange() {
      setMotion(preference.matches ? 'still' : 'running')
    }
    onChange()
    preference.addEventListener('change', onChange)
    return () => preference.removeEventListener('change', onChange)
  }, [])

  const paused = motion === 'still' || motion === 'paused'
  const label = paused ? copy.common.resumeWaves : copy.common.pauseWaves

  return (
    <>
      <svg
        viewBox="0 0 1440 640"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="waves"
        data-motion={motion}
      >
        <defs>
          <linearGradient id="filament" x1="0" x2="0.79" y2="0.65">
            <stop stopColor="currentColor" stopOpacity=".08" />
            <stop offset=".43" stopColor="currentColor" stopOpacity=".6" />
            <stop offset=".65" stopColor="currentColor" stopOpacity=".16" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <g id="ribbon" stroke="url(#filament)" strokeWidth=".9">
            {lines}
          </g>
        </defs>
        <g className="wave">
          <use href="#ribbon" />
        </g>
        <g transform="translate(1440) scale(-1 1)">
          <g className="wave">
            <use href="#ribbon" />
          </g>
        </g>
      </svg>
      <button
        type="button"
        className="motion-control"
        aria-label={label}
        title={label}
        onClick={() => setMotion(paused ? 'running' : 'paused')}
      >
        {paused ? <IconPlayerPlay size={15} /> : <IconPlayerPause size={15} />}
      </button>
    </>
  )
}
