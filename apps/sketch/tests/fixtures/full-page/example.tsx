export default function Example() {
  return (
    <main style={{ height: 800, overflowY: 'auto', background: 'white' }}>
      <h1>Full-page capture fixture</h1>
      <div style={{ height: 2000 }} />
      <section data-test="far" style={{ height: 300 }}>
        <svg
          role="img"
          aria-label="Below-fold sample values: 20, 40, 60"
          width="600"
          height="300"
          viewBox="0 0 600 300"
        >
          <title>Below-fold sample values: 20, 40, 60</title>
          <g fill="#175cd3">
            <rect x="40" y="200" width="120" height="80">
              <title>20</title>
            </rect>
            <rect x="200" y="120" width="120" height="160">
              <title>40</title>
            </rect>
            <rect x="360" y="40" width="120" height="240">
              <title>60</title>
            </rect>
          </g>
        </svg>
      </section>
      <div style={{ height: 4000 }} />
    </main>
  )
}
