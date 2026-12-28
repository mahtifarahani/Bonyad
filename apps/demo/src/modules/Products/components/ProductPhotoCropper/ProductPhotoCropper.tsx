import { useEffect, useState } from 'react'

import { type ImageCrop, ImageCropper } from '@bonyad/ui/image-cropper'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { productMessages } from '../../messages'
import { toDataUrl } from '../../utils/toDataUrl'

/** The square of a chosen photo that the shop will show. */
export function ProductPhotoCropper({
  file,
  onCropChange,
}: {
  file: File
  onCropChange: (crop: ImageCrop) => void
}) {
  const { locale } = useDemoLocale()
  const [src, setSrc] = useState<string>()

  useEffect(() => {
    let current = true
    void toDataUrl(file).then((url) => {
      if (current) setSrc(url)
    })
    return () => {
      current = false
    }
  }, [file])

  if (!src) return null
  return (
    <ImageCropper
      aria-label={productMessages[locale].crop}
      src={src}
      aspectRatio={1}
      onCropChange={onCropChange}
    />
  )
}
