'use client'

import * as React from 'react'
import { IconFlipHorizontal, IconRotateClockwise } from '@tabler/icons-react'
import { cropImage as cropWithUiSdk } from '@ui-sdk/react/image'
import * as ImageCropperPrimitive from '@ui-sdk/react/image-cropper'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import { Button } from '@/components/ui/button'
import { type UiStrings, useUiStrings } from '@/lib/ui-strings'

/** The part to keep, in the image's own pixels, with its rotation and flips. */
type ImageCrop = ImageCropperPrimitive.ImageCrop

type ImageCropperProps = Omit<
  React.ComponentProps<typeof ImageCropperPrimitive.ImageCropper>,
  'className'
> & { className?: string }

/**
 * Chooses the part of an image to keep, for a product photo or an avatar: UI SDK's Image Cropper.
 * `mode="box"` (the default) moves and resizes a selection over the whole image; `mode="frame"` keeps
 * the selection still and pans and zooms the image under it. `aspectRatio` holds the crop's shape.
 *
 * The crop is a box in the image's own pixels. Pass it to `cropImage` for the new `File`. Without
 * children it shows the image with its handles, a zoom, a rotate and a flip button. Name it with
 * `aria-label`. The arrow keys move the selection, plus and minus zoom, and R turns the image.
 *
 * @example
 * const [crop, setCrop] = useState<ImageCrop>()
 *
 * <ImageCropper aria-label="برش عکس محصول" src={url} aspectRatio={1} onCropChange={setCrop} />
 * <Button onClick={async () => upload(await cropImage(file, crop!, { width: 800 }))}>ذخیره</Button>
 *
 * @example
 * // An avatar: a round frame, and only the zoom under it
 * <ImageCropper aria-label="برش عکس پروفایل" src={url} mode="frame" shape="circle" aspectRatio={1}>
 *   <ImageCropperViewport />
 *   <ImageCropperZoom />
 * </ImageCropper>
 */
function ImageCropper({ className, children, ...props }: ImageCropperProps) {
  return (
    <ImageCropperPrimitive.ImageCropper
      className={cn(
        'flex w-full min-w-0 flex-col gap-4 data-disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <ImageCropperViewport />
          <div className="flex items-center gap-2">
            <ImageCropperZoom />
            <ImageCropperRotate />
            <ImageCropperFlip />
          </div>
        </>
      )}
    </ImageCropperPrimitive.ImageCropper>
  )
}

/**
 * The area the image shows in: as wide as its parent, in the image's own shape, or a square for a
 * frame. Without children it renders the image, the selection and, for a box, a handle on each corner.
 *
 * @example
 * // Handles on the edges too
 * <ImageCropperViewport>
 *   <ImageCropperImage alt="" />
 *   <ImageCropperSelection />
 *   <ImageCropperHandle position="n" />
 *   <ImageCropperHandle position="s" />
 * </ImageCropperViewport>
 */
function ImageCropperViewport({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ImageCropperPrimitive.ImageCropperViewport>,
  'className'
> & { className?: string }) {
  return (
    <ImageCropperPrimitive.ImageCropperViewport
      // Numbers of the image, so the same way round in every language.
      dir="ltr"
      // In a phone's drawer a drag here is for the image, not to pull the drawer.
      data-drawer-no-drag=""
      className={cn(
        'max-h-[50dvh] min-h-40 w-full rounded-md bg-muted p-3 data-[mode=box]:aspect-(--image-cropper-aspect-ratio) data-[mode=frame]:aspect-square data-[mode=frame]:p-6',
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <ImageCropperImage alt="" />
          <ImageCropperSelection />
          <ImageCropperHandle position="nw" />
          <ImageCropperHandle position="ne" />
          <ImageCropperHandle position="sw" />
          <ImageCropperHandle position="se" />
        </>
      )}
    </ImageCropperPrimitive.ImageCropperViewport>
  )
}

/**
 * The image, turned and flipped. The cropper's own `aria-label` names it, so `alt` can be empty.
 *
 * @example
 * <ImageCropperViewport>
 *   <ImageCropperImage alt="" />
 *   <ImageCropperSelection />
 * </ImageCropperViewport>
 */
function ImageCropperImage(
  props: React.ComponentProps<typeof ImageCropperPrimitive.ImageCropperImage>,
) {
  return <ImageCropperPrimitive.ImageCropperImage {...props} />
}

/**
 * The part of the image to keep, with lines in thirds while it is dragged.
 *
 * @example
 * <ImageCropperViewport>
 *   <ImageCropperImage alt="" />
 *   <ImageCropperSelection />
 * </ImageCropperViewport>
 */
function ImageCropperSelection({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof ImageCropperPrimitive.ImageCropperSelection>,
  'className' | 'render' | 'children'
> & { className?: string }) {
  const strings = useUiStrings()
  const { formatNumber } = useLocale()
  return (
    <ImageCropperPrimitive.ImageCropperSelection
      aria-label={strings['Crop area']}
      // UI SDK's «crop area» is English only; the name says the same.
      aria-roledescription=""
      className={cn(
        'border-2 border-white shadow-[0_0_0_9999px_oklch(0_0_0/55%)] outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/50 data-[shape=circle]:rounded-full',
        className,
      )}
      render={(part, { crop }) => (
        <div
          {...part}
          aria-valuetext={
            crop
              ? `${formatNumber(crop.width)} × ${formatNumber(crop.height)}`
              : undefined
          }
        />
      )}
      {...props}
    >
      <ImageCropperPrimitive.ImageCropperGrid className="bg-[linear-gradient(to_right,transparent_33.2%,white_33.2%_33.5%,transparent_33.5%_66.5%,white_66.5%_66.8%,transparent_66.8%),linear-gradient(to_bottom,transparent_33.2%,white_33.2%_33.5%,transparent_33.5%_66.5%,white_66.5%_66.8%,transparent_66.8%)] opacity-0 transition-opacity data-dragging:opacity-60 [[data-shape=circle]_&]:rounded-full" />
    </ImageCropperPrimitive.ImageCropperSelection>
  )
}

const HANDLE_NAMES = {
  n: 'Top edge',
  e: 'Right edge',
  s: 'Bottom edge',
  w: 'Left edge',
  ne: 'Top right corner',
  nw: 'Top left corner',
  se: 'Bottom right corner',
  sw: 'Bottom left corner',
} as const satisfies Record<
  ImageCropperPrimitive.ImageCropperHandlePosition,
  keyof UiStrings
>

/**
 * Resizes the selection from one corner or edge, its `position`. It goes beside the selection, and
 * doesn't show in a frame.
 *
 * @example
 * <ImageCropperViewport>
 *   <ImageCropperImage alt="" />
 *   <ImageCropperSelection />
 *   <ImageCropperHandle position="se" />
 * </ImageCropperViewport>
 */
function ImageCropperHandle({
  position,
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof ImageCropperPrimitive.ImageCropperHandle>,
  'className' | 'render'
> & { className?: string }) {
  const strings = useUiStrings()
  const { formatNumber } = useLocale()
  return (
    <ImageCropperPrimitive.ImageCropperHandle
      position={position}
      aria-label={strings[HANDLE_NAMES[position]]}
      aria-roledescription=""
      // A larger area around the dot takes the press.
      className={cn(
        'size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-white shadow-sm outline-none after:absolute after:-inset-3 focus-visible:ring-4 focus-visible:ring-ring/50',
        className,
      )}
      render={(part, { crop }) => (
        <div
          {...part}
          aria-valuetext={
            crop
              ? `${formatNumber(crop.width)} × ${formatNumber(crop.height)}`
              : undefined
          }
        />
      )}
      {...props}
    />
  )
}

/**
 * The zoom, from the largest crop to `maxZoom`.
 *
 * @example
 * <ImageCropper aria-label="برش عکس" src={url} mode="frame" aspectRatio={1}>
 *   <ImageCropperViewport />
 *   <ImageCropperZoom />
 * </ImageCropper>
 */
function ImageCropperZoom({
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof ImageCropperPrimitive.ImageCropperZoom>,
  'className' | 'render'
> & { className?: string }) {
  const strings = useUiStrings()
  const { formatNumber } = useLocale()
  return (
    <ImageCropperPrimitive.ImageCropperZoom
      aria-label={strings.Zoom}
      className={cn(
        'h-6 min-w-0 flex-1 cursor-pointer appearance-none bg-transparent outline-none disabled:pointer-events-none [&::-moz-range-thumb]:size-4.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-white [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-foreground/10 [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-foreground/10 [&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:size-4.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-sm focus-visible:[&::-moz-range-thumb]:ring-4 focus-visible:[&::-moz-range-thumb]:ring-ring/25 focus-visible:[&::-webkit-slider-thumb]:ring-4 focus-visible:[&::-webkit-slider-thumb]:ring-ring/25',
        className,
      )}
      render={(part, { zoom }) => (
        <input
          type="range"
          {...part}
          aria-valuetext={formatNumber(zoom, {
            style: 'percent',
            maximumFractionDigits: 0,
          })}
        />
      )}
      {...props}
    />
  )
}

/**
 * Turns the image a quarter clockwise.
 *
 * @example
 * <ImageCropper aria-label="برش عکس" src={url}>
 *   <ImageCropperViewport />
 *   <ImageCropperRotate />
 * </ImageCropper>
 */
function ImageCropperRotate({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ImageCropperPrimitive.ImageCropperRotate>,
  'color'
>) {
  const strings = useUiStrings()
  return (
    <ImageCropperPrimitive.ImageCropperRotate
      aria-label={children ? undefined : strings.Rotate}
      render={<Button variant="outline" size={children ? 'default' : 'icon'} />}
      {...props}
    >
      {children ?? <IconRotateClockwise aria-hidden="true" />}
    </ImageCropperPrimitive.ImageCropperRotate>
  )
}

/**
 * Mirrors the image left to right, or top to bottom with `direction="vertical"`.
 *
 * @example
 * <ImageCropper aria-label="برش عکس" src={url}>
 *   <ImageCropperViewport />
 *   <ImageCropperFlip />
 * </ImageCropper>
 */
function ImageCropperFlip({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof ImageCropperPrimitive.ImageCropperFlip>,
  'color'
>) {
  const strings = useUiStrings()
  return (
    <ImageCropperPrimitive.ImageCropperFlip
      aria-label={children ? undefined : strings.Flip}
      render={<Button variant="outline" size={children ? 'default' : 'icon'} />}
      {...props}
    >
      {children ?? (
        <IconFlipHorizontal
          aria-hidden="true"
          className={props.direction === 'vertical' ? 'rotate-90' : undefined}
        />
      )}
    </ImageCropperPrimitive.ImageCropperFlip>
  )
}

/**
 * Sets the crop, zooms and turns an `ImageCropper` from outside it.
 *
 * @example
 * const [cropper] = useState(() => createImageCropperController())
 *
 * <ImageCropper aria-label="برش عکس" src={url} controller={cropper} />
 * <Button onClick={() => cropper.setZoom(1)}>همهٔ عکس</Button>
 */
const createImageCropperController =
  ImageCropperPrimitive.createImageCropperController

/**
 * Cuts the image to a crop and gives a new `File`, ready for a form or an upload. `width` or `height`
 * sizes the result; `type` and `quality` choose its format.
 *
 * @example
 * const photo = await cropImage(file, crop, { width: 800, type: 'image/webp' })
 */
const cropImage = cropWithUiSdk

export {
  createImageCropperController,
  cropImage,
  ImageCropper,
  ImageCropperFlip,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom,
}
export type { ImageCrop, ImageCropperProps }
