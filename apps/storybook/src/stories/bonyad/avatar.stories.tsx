import { Avatar, AvatarBadge, AvatarFallback } from '@bonyad/ui/avatar'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Bonyad/Avatar',
  component: Avatar,
  decorators: [
    (Story) => <div className="flex items-center gap-4 p-6">{Story()}</div>,
  ],
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

export const SmallInitials: Story = {
  render: () => (
    <>
      <Avatar size="sm" data-testid="avatar-fa">
        <AvatarFallback>س ر</AvatarFallback>
      </Avatar>
      <Avatar size="sm" data-testid="avatar-fa-badge">
        <AvatarFallback>س ر</AvatarFallback>
        <AvatarBadge />
      </Avatar>
      <Avatar size="sm" data-testid="avatar-en">
        <AvatarFallback>AO</AvatarFallback>
      </Avatar>
      <Avatar size="sm" data-testid="avatar-en-badge">
        <AvatarFallback>AO</AvatarFallback>
        <AvatarBadge />
      </Avatar>
    </>
  ),
}
