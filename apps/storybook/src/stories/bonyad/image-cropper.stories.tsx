import { Button } from '@bonyad/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@bonyad/ui/dialog'
import {
  cropImage,
  type ImageCrop,
  ImageCropper,
  ImageCropperViewport,
  ImageCropperZoom,
} from '@bonyad/ui/image-cropper'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'

import productPhoto from './product-photo.webp'

const meta = {
  title: 'Bonyad/Image Cropper',
  component: ImageCropper,
  args: { src: productPhoto },
} satisfies Meta<typeof ImageCropper>

export default meta
type Story = StoryObj<typeof meta>

/** A square product photo: move and resize the selection, zoom, turn and flip. */
export const ProductPhoto: Story = {
  parameters: {
    controls: { disable: false, include: ['aspectRatio', 'disabled'] },
  },
  args: { 'aria-label': 'برش عکس محصول', aspectRatio: 1 },
  decorators: [(Story) => <div className="max-w-md p-6">{Story()}</div>],
}

/** A round frame that stays still, with the image moving under it. */
export const Avatar: Story = {
  decorators: [(Story) => <div className="max-w-xs p-6">{Story()}</div>],
  render: (args) => (
    <ImageCropper
      {...args}
      aria-label="برش عکس پروفایل"
      mode="frame"
      shape="circle"
      aspectRatio={1}
    >
      <ImageCropperViewport />
      <ImageCropperZoom />
    </ImageCropper>
  ),
}

export const Disabled: Story = {
  args: { 'aria-label': 'برش عکس محصول', aspectRatio: 4 / 3, disabled: true },
  decorators: [(Story) => <div className="max-w-md p-6">{Story()}</div>],
}

function ProductPhotoDialog() {
  const [open, setOpen] = useState(false)
  const [crop, setCrop] = useState<ImageCrop>()
  const [photo, setPhoto] = useState<{ url: string; name: string }>()
  useEffect(() => () => URL.revokeObjectURL(photo?.url ?? ''), [photo])

  const save = async () => {
    if (!crop) return
    const file = await cropImage(productPhoto, crop, {
      width: 400,
      type: 'image/webp',
      name: 'mug.webp',
    })
    setPhoto({ url: URL.createObjectURL(file), name: file.name })
    setOpen(false)
  }

  return (
    <div className="flex flex-col items-start gap-4 p-6">
      {photo && (
        <img
          src={photo.url}
          alt="عکس برش‌خوردهٔ لیوان سرامیکی"
          className="size-32 rounded-md border"
        />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button variant="outline" />}>
          برش عکس محصول
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>برش عکس محصول</DialogTitle>
            <DialogDescription>
              عکس فروشگاه مربع است. بخش اصلی عکس را در کادر بگذارید.
            </DialogDescription>
          </DialogHeader>
          <ImageCropper
            aria-label="برش عکس لیوان سرامیکی"
            src={productPhoto}
            aspectRatio={1}
            onCropChange={setCrop}
          />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              انصراف
            </DialogClose>
            <Button onClick={() => void save()}>ذخیرهٔ عکس</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

/** In a dialog, a drawer on a phone: dragging the image doesn't move the drawer. */
export const InDialog: Story = { render: () => <ProductPhotoDialog /> }
