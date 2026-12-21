import type {
  AttachmentInfo,
  AttachmentKind,
} from '../../shared/protocol-inputs.ts'
import type { ComposerChip } from './tile-kinds'
import type { ClipboardEvent, DragEvent, HTMLAttributes } from 'react'

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { api } from '@/lib/api'

import { parseFigmaUrl } from '../../shared/protocol-inputs.ts'
import { fileKind, attachmentThumbs as thumbs } from './tile-kinds'
import { tx } from '@/lib/i18n'

interface AttachmentsHandle {
  chips: ComposerChip[]
  pending: string[]
  refresh(): void
  markSent(ids: string[]): void
  onFiles(files: File[]): void
  onPaste?(e: ClipboardEvent<HTMLTextAreaElement>): void
  dropProps: HTMLAttributes<HTMLElement>
  dragging: boolean
}

function send(
  url: string,
  body: FormData,
  onProgress: (fraction: number) => void,
): Promise<{ ok: boolean; json<T = { message?: string }>(): Promise<T> }> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', url)
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total)
    }
    request.onerror = () => reject(new Error('upload failed'))
    request.onload = () =>
      resolve({
        ok: request.status >= 200 && request.status < 300,
        json: async <T>() => JSON.parse(request.responseText) as T,
      })
    request.send(body)
  })
}

async function downscale(file: File): Promise<File> {
  if (
    !/^image\/(png|jpeg|webp)$/.test(file.type) &&
    !/\.(png|jpe?g|webp)$/i.test(file.name)
  )
    return file
  const image = await createImageBitmap(file)
  try {
    const edge = Math.max(image.width, image.height)
    if (edge <= 2000) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round((image.width * 2000) / edge))
    canvas.height = Math.max(1, Math.round((image.height * 2000) / edge))
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    )
    if (!blob)
      throw new Error(tx('تصویر خوانده نشد.', 'Could not read the image.'))
    return new File([blob], `${file.name.replace(/\.[^.]*$/, '')}.png`, {
      type: 'image/png',
    })
  } finally {
    image.close()
  }
}

export function useAttachments(
  id: string | null,
  o: {
    running: boolean
    ensureId?: () => Promise<string>
    hidden?: ReadonlySet<string>
  },
): AttachmentsHandle {
  const [attachments, setAttachments] = useState<AttachmentInfo[]>([])
  const [sent, setSent] = useState<Set<string>>(new Set())
  const [errors, setErrors] = useState<
    { key: string; label: string; error: string }[]
  >([])
  const [figmaPending, setFigmaPending] = useState<
    { key: string; chatId: string }[]
  >([])
  const [uploads, setUploads] = useState<
    {
      key: string
      label: string
      chatId: string
      fileKind: AttachmentKind
      progress: number
      thumb?: string
    }[]
  >([])
  // The chat files go to: `id`, or the chat just created for a first message (async code reads
  // the ref, render reads the state).
  const currentId = useRef(id)
  const [shownId, setShownId] = useState(id)
  const [filesFor, setFilesFor] = useState(id)
  if (filesFor !== id) {
    setFilesFor(id)
    setShownId(id)
    setAttachments([])
    setErrors([])
    setFigmaPending((previous) =>
      previous.filter((pending) => pending.chatId === id),
    )
    setUploads((previous) =>
      previous.filter((pending) => pending.chatId === id),
    )
  }
  useLayoutEffect(() => {
    currentId.current = id
  }, [id])
  const revision = useRef(0)
  const wasRunning = useRef(o.running)
  const showError = useCallback(
    (chatId: string | null, label: string, error: string) => {
      if (currentId.current !== chatId) return
      setErrors((previous) => [
        ...previous,
        { key: crypto.randomUUID(), label, error },
      ])
    },
    [],
  )
  const load = useCallback(
    (chatId: string) => {
      const requested = ++revision.current
      void api
        .files(chatId)
        .then((files) => {
          if (currentId.current === chatId && revision.current === requested)
            setAttachments(files)
        })
        .catch(() =>
          showError(
            chatId,
            tx('پیوست‌ها', 'Attachments'),
            tx(
              'پیوست‌ها دریافت نشدند. دوباره تلاش کنید.',
              'Could not load the attachments. Try again.',
            ),
          ),
        )
    },
    [showError],
  )
  const refresh = useCallback(() => {
    if (id) load(id)
  }, [id, load])
  useEffect(() => {
    refresh()
  }, [refresh])
  const resolveId = async () => {
    const before = currentId.current
    const chatId = id ?? (await o.ensureId?.())
    if (
      !chatId ||
      (currentId.current !== before && currentId.current !== chatId)
    )
      return null
    currentId.current = chatId
    setShownId(chatId)
    return chatId
  }
  useEffect(() => {
    if (wasRunning.current && !o.running) refresh()
    wasRunning.current = o.running
  }, [o.running, refresh])

  const upload = async (files: File[]) => {
    let chatId: string | null
    try {
      chatId = await resolveId()
    } catch {
      showError(
        currentId.current,
        tx('پیوست‌ها', 'Attachments'),
        tx(
          'گفتگو ساخته نشد. دوباره تلاش کنید.',
          'Could not create the chat. Try again.',
        ),
      )
      return
    }
    if (!chatId) return
    const pending = files.map((file) => ({
      key: crypto.randomUUID(),
      label: file.name,
      chatId,
      fileKind: fileKind(file.name),
      progress: 0,
      thumb:
        fileKind(file.name) === 'image' ? URL.createObjectURL(file) : undefined,
    }))
    setUploads((previous) => [...previous, ...pending])
    for (const [index, original] of files.entries()) {
      let stored = false
      try {
        const file = await downscale(original)
        const body = new FormData()
        body.append('file', file)
        const response = await send(api.url.files(chatId), body, (progress) =>
          setUploads((previous) =>
            previous.map((item) =>
              item.key === pending[index]!.key ? { ...item, progress } : item,
            ),
          ),
        )
        if (!response.ok) {
          const error = await response.json()
          showError(
            chatId,
            original.name,
            error.message ||
              tx(
                'فایل اضافه نشد. دوباره تلاش کنید.',
                'Could not add the file. Try again.',
              ),
          )
        } else {
          const info: AttachmentInfo = await response.json()
          const url = pending[index]!.thumb
          if (url) {
            thumbs.set(info.id, url)
            stored = true
          }
          load(chatId)
        }
      } catch {
        showError(
          chatId,
          original.name,
          tx(
            'فایل اضافه نشد. دوباره تلاش کنید.',
            'Could not add the file. Try again.',
          ),
        )
      } finally {
        const url = pending[index]!.thumb
        if (url && !stored) URL.revokeObjectURL(url)
        setUploads((previous) =>
          previous.filter((item) => item.key !== pending[index]!.key),
        )
      }
    }
  }
  const attachFigma = async (url: string) => {
    let chatId: string | null
    try {
      chatId = await resolveId()
    } catch {
      showError(
        currentId.current,
        tx('فیگما', 'Figma'),
        tx(
          'گفتگو ساخته نشد. دوباره تلاش کنید.',
          'Could not create the chat. Try again.',
        ),
      )
      return
    }
    if (!chatId) return
    const key = crypto.randomUUID()
    setFigmaPending((previous) => [...previous, { key, chatId }])
    try {
      const response = await fetch(`${api.url.files(chatId)}/figma`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      if (!response.ok) {
        const error = await response.json()
        showError(
          chatId,
          tx('فیگما', 'Figma'),
          error.message ||
            tx(
              'دریافت فریم از فیگما انجام نشد.',
              'Could not fetch the frame from Figma.',
            ),
        )
      } else load(chatId)
    } catch {
      showError(
        chatId,
        tx('فیگما', 'Figma'),
        tx(
          'دریافت فریم از فیگما انجام نشد.',
          'Could not fetch the frame from Figma.',
        ),
      )
    } finally {
      setFigmaPending((previous) =>
        previous.filter((pending) => pending.key !== key),
      )
    }
  }
  // Files dropped anywhere on the chat; a counter keeps the state across child elements.
  const [isDragActive, setDragActive] = useState(false)
  const depth = useRef(0)
  const hasFiles = (event: DragEvent<HTMLElement>) =>
    event.dataTransfer?.types.includes('Files') ?? false
  const dropProps: HTMLAttributes<HTMLElement> = {
    onDragEnter: (event: DragEvent<HTMLElement>) => {
      if (!hasFiles(event)) return
      event.preventDefault()
      if (depth.current++ === 0) setDragActive(true)
    },
    onDragOver: (event: DragEvent<HTMLElement>) => {
      if (hasFiles(event)) event.preventDefault()
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      if (!hasFiles(event)) return
      if (--depth.current <= 0) {
        depth.current = 0
        setDragActive(false)
      }
    },
    onDrop: (event: DragEvent<HTMLElement>) => {
      if (!hasFiles(event)) return
      event.preventDefault()
      depth.current = 0
      setDragActive(false)
      void upload([...(event.dataTransfer?.files ?? [])])
    },
  }
  const remove = async (a: AttachmentInfo) => {
    if (!id) return
    try {
      await api.deleteFile(id, a.id)
      const url = thumbs.get(a.id)
      if (url) URL.revokeObjectURL(url)
      thumbs.delete(a.id)
      if (currentId.current === id) refresh()
    } catch {
      showError(
        id,
        a.name,
        tx(
          'فایل حذف نشد. دوباره تلاش کنید.',
          'Could not remove the file. Try again.',
        ),
      )
    }
  }
  return {
    chips: [
      ...figmaPending
        .filter((pending) => pending.chatId === shownId)
        .map((pending) => ({
          key: pending.key,
          kind: 'figma' as const,
          label: tx('در حال دریافت از فیگما…', 'Fetching from Figma…'),
          state: 'uploading' as const,
          removable: false,
          onRemove() {
            // shortcut: pending retrieval cannot be cancelled; add cancellation if requested.
          },
        })),
      ...uploads
        .filter((pending) => pending.chatId === shownId)
        .map((pending) => ({
          ...pending,
          kind: 'file' as const,
          state: 'uploading' as const,
          removable: false,
          onRemove() {},
        })),
      ...attachments
        .filter(
          (a) =>
            !o.hidden?.has(a.id) && !sent.has(a.id) && a.announcedTurn === null,
        )
        .filter(
          (a, i, all) =>
            all.findIndex((b) => b.name === a.name && b.size === a.size) === i,
        )
        .map((a) => ({
          key: a.id,
          kind: a.kind === 'figma' ? ('figma' as const) : ('file' as const),
          label: a.name,
          fileKind: a.kind,
          size: a.size,
          thumb: thumbs.get(a.id),
          onOpen: thumbs.has(a.id)
            ? () => window.open(thumbs.get(a.id), '_blank')
            : undefined,
          onRemove() {
            void remove(a)
          },
        })),
      ...errors.map((error) => ({
        ...error,
        kind: 'file' as const,
        onRemove() {
          setErrors((previous) => previous.filter((e) => e.key !== error.key))
        },
      })),
    ],
    // Selection screenshots ride on their items, and a steered message may not be announced yet.
    pending: attachments
      .filter(
        (a) =>
          !o.hidden?.has(a.id) && !sent.has(a.id) && a.announcedTurn === null,
      )
      .map((a) => a.id),
    refresh,
    markSent: (ids) => setSent((previous) => new Set([...previous, ...ids])),
    onFiles: (files) => void upload(files),
    onPaste(event) {
      const files = Array.from(event.clipboardData.files)
      if (files.length) {
        event.preventDefault()
        void upload(files)
      } else {
        const url = event.clipboardData.getData('text/plain').trim()
        if (!parseFigmaUrl(url)) return
        event.preventDefault()
        void attachFigma(url)
      }
    },
    dragging: isDragActive,
    dropProps,
  }
}
