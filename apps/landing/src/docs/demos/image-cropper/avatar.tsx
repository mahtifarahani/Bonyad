import {
  ImageCropper,
  ImageCropperViewport,
  ImageCropperZoom,
} from '@bonyad/ui/image-cropper'

// A URL, or `URL.createObjectURL(file)` for a picked file.
const PHOTO = '/product-photo.webp'

export default function ImageCropperAvatar() {
  return (
    <ImageCropper
      aria-label="Crop the profile photo"
      src={PHOTO}
      mode="frame"
      shape="circle"
      aspectRatio={1}
      className="max-w-64"
    >
      <ImageCropperViewport />
      <ImageCropperZoom />
    </ImageCropper>
  )
}
