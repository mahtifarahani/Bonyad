import { Badge } from '@bonyad/ui/badge'
import { Card } from '@bonyad/ui/card'

// Regression shape: one Card with flex cells, not separate cards in a grid.
export default function Example() {
  const kpis = [
    { label: 'تیکت‌های ورودی', value: 25, share: undefined },
    { label: 'پردازش‌شده در Beacon', value: 10, share: 40 },
    { label: 'پیشنهاد پیامک', value: 5, share: 20 },
    { label: 'هندآف', value: 5, share: 20 },
  ]
  return (
    <div className="flex flex-col gap-4 p-4">
      <Badge variant="secondary">پوشش ناقص</Badge>
      <Badge variant="secondary">دادهٔ تاریخی</Badge>
      <Card className="p-0">
        <div className="flex flex-wrap divide-x divide-border">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="flex min-w-[220px] flex-1 flex-col gap-1 p-4"
            >
              <span className="text-sm text-muted-foreground">{kpi.label}</span>
              <div className="flex items-baseline gap-2">
                <span className="text-[28px] font-bold">{kpi.value}</span>
                <span className="text-sm text-muted-foreground">تیکت</span>
                {kpi.share !== undefined && (
                  <span className="text-sm text-muted-foreground">{`(${kpi.share}٪ از ورودی)`}</span>
                )}
              </div>
              <a href="#tickets">مشاهده تیکت‌ها</a>
            </div>
          ))}
        </div>
      </Card>
      <table>
        <thead>
          <tr>
            <th>
              <span
                style={{
                  display: 'block',
                  width: 10,
                  lineHeight: '20px',
                  overflowWrap: 'anywhere',
                }}
              >
                شماره
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              {['شناسه', 'issue_triage_beacon', 'و', 'voucher-review-v2'].join(
                ' ',
              )}
            </td>
          </tr>
        </tbody>
      </table>
      <button
        style={{
          width: 12,
          padding: 0,
          lineHeight: '20px',
          overflowWrap: 'anywhere',
        }}
      >
        بازنشانی
      </button>
      <Card className="h-[100px] w-[260px] overflow-hidden p-0">
        <div className="recharts-wrapper">
          <svg width="320" height="100" direction="ltr">
            <text className="recharts-cartesian-axis-tick-value" x="270" y="30">
              برچسب بیرون
            </text>
            <text className="recharts-label" x="20" y="20">
              <tspan x="20" dy="0">
                ا
              </tspan>
              <tspan x="20" dy="20">
                ب
              </tspan>
              <tspan x="20" dy="20">
                ج
              </tspan>
            </text>
          </svg>
        </div>
      </Card>
      <table style={{ display: 'none' }}>
        <tbody>
          <tr>
            <td>hidden_code</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
