import { logoPath } from './BonyadLogo'

// Each square projects onto the same isometric plane. The vertical offsets
// separate the layers without changing the perspective of their contents.
export function Foundation() {
  return (
    <svg
      className="foundation"
      viewBox="0 0 600 500"
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id="glass" x2="1" y2="1">
          <stop stopColor="currentColor" stopOpacity=".82" />
          <stop offset=".49" stopColor="var(--background)" stopOpacity=".96" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".6" />
        </linearGradient>
        <linearGradient id="rim">
          {[0, 0.04, 0.28, 0.47, 0.5, 0.53, 0.82, 0.96, 1].map((offset, i) => (
            <stop
              key={offset}
              offset={offset}
              stopColor={i % 2 ? 'currentColor' : 'white'}
              stopOpacity={i === 2 || i === 6 ? 0.12 : 0.9}
            />
          ))}
        </linearGradient>
        <pattern id="mesh" width="24" height="24" patternUnits="userSpaceOnUse">
          <path stroke="currentColor" opacity=".42" d="M0 24V0H24" />
        </pattern>
        <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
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
      {[352, 284, 216, 148].map((height, index) => (
        <g transform={`translate(300 ${height})`} key={height}>
          <g className="sheet">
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
              {index === 3 && (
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
      ))}
    </svg>
  )
}
