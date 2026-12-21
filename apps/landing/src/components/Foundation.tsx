import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react'
import type { Locale } from '../content/copy'
import { logoPath } from './BonyadLogo'

const layers = [
  [
    ['UI', '/docs/start'],
    ['i18n', '/docs/persian'],
  ],
  [
    ['App', '/docs/ravand/app'],
    ['Query', '/docs/panel#errors-adapter-and-query-client'],
  ],
  [
    ['Router', '/docs/ravand/router'],
    ['Auth', '/docs/panel#auth-and-typed-permissions'],
  ],
  [
    ['Layouts', '/docs/ravand/layouts'],
    ['Tabs', '/docs/recipes/tabs'],
  ],
  [
    ['Table', '/docs/lists'],
    ['Filters', '/docs/lists#define-the-url-schema-with-tablesearch'],
  ],
  [
    ['Form', '/docs/forms'],
    ['Dialog', '/docs/ravand/dialog'],
  ],
  [
    ['MCP', '/docs/agents'],
    ['CLI', '/docs/agents#ravand-cli'],
  ],
] as const
const layerY = (index: number) => 442 - index * 54

// Each square projects onto the same isometric plane. The vertical offsets
// separate the layers without changing the perspective of their contents.
export function Foundation({ locale }: { locale: Locale }) {
  const [paused, setPaused] = useState(false)
  const [active, setActive] = useState<number>()
  const label =
    locale === 'fa'
      ? paused
        ? 'ادامه حرکت'
        : 'توقف حرکت'
      : paused
        ? 'Play animation'
        : 'Pause animation'
  return (
    <div
      className="assembly"
      data-paused={paused}
      dir="ltr"
      onPointerLeave={() => setActive(undefined)}
    >
      <svg
        className="foundation"
        onPointerLeave={() => setActive(undefined)}
        viewBox="0 0 600 560"
        aria-hidden="true"
        fill="none"
      >
        <defs>
          <linearGradient id="glass" x2="1" y2="1">
            <stop stopColor="currentColor" stopOpacity=".82" />
            <stop
              offset=".49"
              stopColor="var(--background)"
              stopOpacity=".96"
            />
            <stop offset="1" stopColor="currentColor" stopOpacity=".6" />
          </linearGradient>
          <linearGradient id="rim">
            {[0, 0.04, 0.28, 0.47, 0.5, 0.53, 0.82, 0.96, 1].map(
              (offset, i) => (
                <stop
                  key={offset}
                  offset={offset}
                  stopColor={i % 2 ? 'currentColor' : 'white'}
                  stopOpacity={i === 2 || i === 6 ? 0.12 : 0.9}
                />
              ),
            )}
          </linearGradient>
          <pattern
            id="mesh"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path stroke="currentColor" opacity=".42" d="M0 24V0H24" />
          </pattern>
          <pattern
            id="dots"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="6" cy="6" r="1.3" fill="currentColor" />
          </pattern>
          <filter id="bloom" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <rect
            id="plane"
            x="-144"
            y="-144"
            width="288"
            height="288"
            rx="24"
            transform="matrix(.76 .42 -.76 .42 0 0)"
          />
          <g id="traces" stroke="currentColor">
            {Array.from({ length: 7 }, (_, i) => (
              <path
                key={i}
                d={`M0 ${i * 10}l-130 72v${22 + i * 6}l-126 70`}
                opacity={i % 3 === 0 ? 0.8 : 0.3}
              />
            ))}
            <circle cx="-130" cy="72" r="3" fill="currentColor" />
            <circle cx="-130" cy="172" r="3" fill="currentColor" />
          </g>
        </defs>
        <g className="wiring">
          <use href="#traces" x="221" y="243" />
          <use href="#traces" transform="translate(373 238) scale(-1 1)" />
          <use href="#traces" transform="translate(245 223) scale(1 -1)" />
          <use href="#traces" transform="translate(365 227) scale(-1 -1)" />
          <path
            d="M95 93V368M505 93V368M300 0V500M0 253H600"
            stroke="currentColor"
            strokeDasharray="3 6"
            opacity=".55"
          />
        </g>
        {layers.map((pair, index) => (
          <g
            transform={`translate(300 ${layerY(index)})`}
            key={pair[0][0]}
            data-active={active === index}
            className="layer"
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setActive(index)
            }}
            onPointerLeave={() => setActive(undefined)}
          >
            <g
              className="sheet"
              style={{ animationDelay: `${-index * 0.85}s` }}
            >
              <g
                className="plate"
                style={{
                  transform: `translateX(calc(var(--shift, 0px) * ${index - 3}))`,
                }}
              >
                <g transform="scale(.78 .78)">
                  <use
                    href="#plane"
                    y="10"
                    fill="currentColor"
                    opacity=".55"
                    filter="url(#bloom)"
                  />
                  <use
                    href="#plane"
                    y="9"
                    stroke="currentColor"
                    fill="var(--background)"
                  />
                  <use
                    href="#plane"
                    y="5"
                    stroke="url(#rim)"
                    strokeWidth="7"
                    opacity=".65"
                  />
                  <use
                    href="#plane"
                    fill="url(#glass)"
                    stroke="url(#rim)"
                    strokeWidth="2"
                  />
                  <use
                    href="#plane"
                    className="current"
                    stroke="white"
                    strokeWidth="3"
                    strokeDasharray="64 1152"
                  />
                  <g transform="matrix(.76 .42 -.76 .42 0 0)">
                    <rect
                      x="-135"
                      y="-135"
                      width="270"
                      height="270"
                      rx="17"
                      fill={index === 0 ? 'url(#dots)' : 'url(#mesh)'}
                      stroke="currentColor"
                      opacity=".7"
                    />
                    {index === layers.length - 1 && (
                      <>
                        <path
                          d={logoPath}
                          transform="translate(-80 -80) scale(5)"
                          fill="currentColor"
                        />
                        <path
                          d={logoPath}
                          transform="translate(-88 -88) scale(5)"
                          fill="white"
                          filter="url(#bloom)"
                        />
                        <path
                          d={logoPath}
                          transform="translate(-88 -88) scale(5)"
                          fill="white"
                        />
                      </>
                    )}
                    {[-120, 120].flatMap((x) =>
                      [-120, 120].map((y) => (
                        <path
                          key={x + ',' + y}
                          transform={`translate(${x} ${y})`}
                          stroke="white"
                          strokeWidth="2"
                          d="M-5 0H5M0 -5V5"
                        />
                      )),
                    )}
                  </g>
                </g>
              </g>
              {pair.map(([name], side) => (
                <g key={name} transform={side ? 'scale(-1 1)' : undefined}>
                  <path
                    d="M-140 12H-170L-187 -5H-208"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="-140"
                    cy="12"
                    r="3.5"
                    fill="currentColor"
                    stroke="white"
                  />
                </g>
              ))}
            </g>
          </g>
        ))}
      </svg>
      {layers.flatMap((pair, i) =>
        pair.map(([name, href]) => (
          <Link
            key={name}
            className="layer-link"
            data-active={active === i}
            to={href.split('#')[0]}
            hash={href.split('#')[1]}
            style={{ insetBlockStart: `${((layerY(i) - 5) / 560) * 100}%` }}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(undefined)}
            onMouseEnter={() => setActive(i)}
            onPointerLeave={() => setActive(undefined)}
          >
            {name}
          </Link>
        )),
      )}
      <button
        type="button"
        aria-label={label}
        title={label}
        className="motion-control"
        onClick={() => setPaused(!paused)}
      >
        {paused ? <IconPlayerPlay size={15} /> : <IconPlayerPause size={15} />}
      </button>
    </div>
  )
}
