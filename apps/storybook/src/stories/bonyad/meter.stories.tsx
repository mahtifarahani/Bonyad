import { useLocale } from '@bonyad/ui/locale'
import { Meter, MeterLabel, MeterValue } from '@bonyad/ui/meter'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Bonyad/Meter',
  component: Meter,
  decorators: [(Story) => <div className="w-80 p-6">{Story()}</div>],
} satisfies Meta<typeof Meter>

export default meta
type Story = StoryObj<typeof meta>

function MeterStates() {
  const { formatNumber } = useLocale()
  return (
    <div className="flex flex-col gap-6">
      <Meter value={38} low={60} high={85} optimum={0}>
        <MeterLabel>فضای ذخیره‌سازی (بهینه)</MeterLabel>
        <MeterValue />
      </Meter>
      <Meter value={74} low={60} high={85} optimum={0}>
        <MeterLabel>سهمیهٔ درخواست API (هشدار)</MeterLabel>
        <MeterValue />
      </Meter>
      <Meter value={93} low={60} high={85} optimum={0}>
        <MeterLabel>حافظهٔ سرور (بحرانی)</MeterLabel>
        <MeterValue />
      </Meter>
      <Meter
        value={14}
        min={0}
        max={100}
        low={20}
        high={60}
        optimum={100}
        getValueLabel={(v, d) =>
          `${formatNumber(v)} از ${formatNumber(d.max)} عدد در انبار`
        }
      >
        <MeterLabel>موجودی انبار (کمبود)</MeterLabel>
        <MeterValue>
          {formatNumber(14)} / {formatNumber(100)} عدد
        </MeterValue>
      </Meter>
      <Meter value={55}>
        <MeterLabel>مصرف پهنای باند (پیش‌فرض)</MeterLabel>
        <MeterValue />
      </Meter>
    </div>
  )
}

export const AllStates: Story = {
  args: { value: 50 },
  render: () => <MeterStates />,
}
