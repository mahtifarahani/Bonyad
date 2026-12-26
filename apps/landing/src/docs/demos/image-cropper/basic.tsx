import { useState } from 'react'
import { Button } from '@bonyad/ui/button'
import {
  cropImage,
  type ImageCrop,
  ImageCropper,
} from '@bonyad/ui/image-cropper'

// A URL, or `URL.createObjectURL(file)` for a picked file.
const PHOTO = '/product-photo.webp'

export default function ImageCropperBasic() {
  const [crop, setCrop] = useState<ImageCrop>()
  const [result, setResult] = useState<File>()

  const save = async () => {
    if (crop) setResult(await cropImage(PHOTO, crop, { type: 'image/webp' }))
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <ImageCropper
        aria-label="Crop the product photo"
        src={PHOTO}
        aspectRatio={1}
        onCropChange={setCrop}
      />
      <Button onClick={() => void save()}>Save photo</Button>
      {result && (
        <output className="text-sm text-muted-foreground" dir="ltr">
          {result.name} ({result.type})
        </output>
      )}
    </div>
  )
}
