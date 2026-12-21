import { Badge } from '@bonyad/ui/badge'
import { Card } from '@bonyad/ui/card'

export default function Example() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <Badge variant="secondary">متصل</Badge>
      <Card className="p-4">
        <p className="text-sm">تیکت‌های ورودی</p>
        <h6 className="text-[28px]">25</h6>
        <p className="text-sm">تیکت</p>
      </Card>
      <table>
        <thead>
          <tr>
            <th style={{ lineHeight: '20px' }}>شماره</th>
            <th>
              <span
                style={{ display: 'block', width: 140, lineHeight: '20px' }}
              >
                عنوان طولانی در دو خط
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>آماده بررسی</td>
            <td>Beacon Harbor abc PENDING_REVIEW 1403-08-23</td>
          </tr>
        </tbody>
      </table>
      <button style={{ width: 180, lineHeight: '20px' }}>
        بازنشانی تنظیمات
      </button>
      <Card className="h-[100px] w-[320px] p-0">
        <div className="recharts-wrapper">
          <svg width="320" height="100" direction="ltr">
            <text className="recharts-cartesian-axis-tick-value" x="20" y="30">
              برچسب کامل
            </text>
            <text className="recharts-label" x="20" y="50">
              <tspan x="20">دو خط</tspan>
              <tspan x="20" dy="20">
                خوانا
              </tspan>
            </text>
          </svg>
        </div>
      </Card>
      <div style={{ display: 'none' }}>
        <Badge variant="secondary">پوشش ناقص</Badge>
        <table>
          <tbody>
            <tr>
              <td>hidden_code</td>
            </tr>
          </tbody>
        </table>
        <button>حروف</button>
      </div>
      <p>این توضیح عادی شامل 40٪ است.</p>
    </div>
  )
}
