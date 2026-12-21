import type { ComposerChip } from './tile-kinds'

import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { useState } from 'react'

import { formatNumber } from '@/lib/intl'
import { Icon } from '@/components/Icon/Icon'
import { DUR, EASE } from '@/lib/motion'
import { Tooltip, TooltipContent, TooltipTrigger } from '@bonyad/ui/tooltip'

import { KINDS, sizeText, TINTS } from './tile-kinds'
import { tx } from '@/lib/i18n'

type TileSize = 'md' | 'sm' | 'xs'

const DIMS = {
  md: { w: 'w-36', media: 'h-20', row: 'h-[26px]', icon: 24 },
  sm: { w: 'w-[104px]', media: 'h-[58px]', row: 'h-[26px]', icon: 24 },
  xs: { w: 'w-[88px]', media: 'h-11', row: 'h-[22px]', icon: 20 },
} as const

function Pin({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-4 shrink-0 items-center justify-center bg-[var(--sel,#2563eb)] text-[10px] font-semibold leading-none text-white [border-radius:8px_8px_8px_2px]"
    >
      {formatNumber(n)}
    </span>
  )
}

function Thumb({ src, dim }: { src: string; dim?: boolean }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <img
      data-testid="tile-thumb"
      alt=""
      src={src}
      draggable={false}
      ref={(node) => {
        if (node?.complete && node.naturalWidth > 0) setLoaded(true)
      }}
      onLoad={() => setLoaded(true)}
      className="absolute inset-0 size-full object-cover object-top transition-opacity duration-150 ease-out"
      style={{ opacity: loaded ? (dim ? 0.5 : 1) : 0 }}
    />
  )
}

export function Tile({
  chip,
  size = 'md',
  animate = true,
}: {
  chip: ComposerChip
  size?: TileSize
  animate?: boolean
}) {
  const reduced = useReducedMotion()
  const dim = DIMS[size]
  const state = chip.error ? 'error' : (chip.state ?? 'done')
  const isItem = chip.kind === 'item'
  const kind = chip.fileKind ?? (chip.kind === 'figma' ? 'figma' : 'text')
  const meta = KINDS[kind]
  const tint = state === 'error' ? 'pdf' : isItem ? 'media' : TINTS[kind]
  const uploading = state === 'uploading'
  const thumb = chip.thumb && !chip.thumbFailed ? chip.thumb : undefined
  const skeleton = isItem && chip.thumbPending && !thumb
  const icon =
    state === 'error' ? 'circle-alert' : isItem ? 'select' : meta.icon
  const name =
    state === 'error'
      ? chip.error!
      : uploading && chip.kind !== 'figma'
        ? tx('در حال بارگذاری…', 'Loading…')
        : isItem
          ? chip.text || chip.label
          : chip.label
  const dot =
    chip.kind === 'file' && state === 'done' ? name.lastIndexOf('.') : -1
  const tip = isItem
    ? chip.thumbFailed
      ? tx('تصویر این بخش گرفته نشد', 'Could not capture this part')
      : `${chip.label}: ${chip.note || tx('بدون یادداشت', 'No note')}`
    : state === 'error'
      ? chip.error!
      : [
          chip.label,
          meta.label,
          chip.size !== undefined && sizeText(chip.size, formatNumber),
        ]
          .filter(Boolean)
          .join(' · ')
  const clickable = !!chip.onOpen && !uploading && state !== 'error'
  const surface = (
    <>
      <span
        className={`relative flex w-full shrink-0 items-center justify-center overflow-hidden ${dim.media} ${skeleton ? 'animate-pulse bg-muted motion-reduce:animate-none' : ''}`}
      >
        {thumb ? (
          <Thumb src={thumb} dim={uploading} />
        ) : (
          !skeleton && (
            <Icon
              name={icon}
              size={dim.icon}
              className="text-[var(--tile-fg)]"
            />
          )
        )}
        {uploading && chip.progress !== undefined && (
          <span
            aria-hidden="true"
            data-testid="tile-progress"
            className="absolute inset-x-0 bottom-0 h-0.5 origin-right bg-[var(--primary)] transition-transform duration-[120ms] ease-linear"
            style={{ transform: `scaleX(${chip.progress})` }}
          />
        )}
      </span>
      <span
        className={`flex w-full min-w-0 items-center gap-1.5 px-2 ${dim.row}`}
      >
        {isItem && chip.n !== undefined ? (
          <Pin n={chip.n} />
        ) : (
          !uploading &&
          size !== 'xs' && (
            <Icon
              name={icon}
              size={14}
              className="shrink-0 text-[var(--tile-fg)]"
            />
          )
        )}
        <span
          className={`min-w-0 flex-1 text-start text-xs leading-none ${state === 'error' ? 'text-destructive' : 'text-foreground'}`}
        >
          <bdi
            dir="auto"
            className={
              dot > 0
                ? 'flex min-w-0 max-w-full'
                : 'inline-block max-w-full truncate align-bottom'
            }
          >
            {dot > 0 ? (
              <>
                <span className="truncate">{name.slice(0, dot)}</span>
                <span className="shrink-0">{name.slice(dot)}</span>
              </>
            ) : (
              name
            )}
          </bdi>
        </span>
      </span>
    </>
  )
  const frame =
    'flex w-full flex-col overflow-hidden rounded-xl border border-[var(--tile-line)] bg-[var(--tile-bg)] text-start'
  return (
    <m.li
      data-kind={size === 'xs' ? `sent-${chip.kind}` : chip.kind}
      data-tint={tint}
      data-size={size}
      data-state={state}
      data-testid="tile"
      role={uploading ? 'status' : undefined}
      aria-label={isItem ? tip : undefined}
      layout={animate && !reduced ? 'position' : false}
      initial={animate ? { opacity: 0, scale: reduced ? 1 : 0.96 } : false}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: DUR.exit, ease: EASE.out } }}
      transition={{ duration: 0.18, ease: EASE.out }}
      className={`group/tile relative shrink-0 ${dim.w}`}
    >
      <Tooltip>
        <TooltipTrigger
          render={
            clickable ? (
              <button
                type="button"
                aria-label={
                  isItem
                    ? `${tx('یادداشت', 'Note')} ${formatNumber(chip.n ?? 0)}: ${chip.label}`
                    : chip.label
                }
                className={`${frame} outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]`}
                onClick={chip.onOpen}
              />
            ) : (
              <div className={frame} />
            )
          }
        >
          {surface}
        </TooltipTrigger>
        <TooltipContent>{tip}</TooltipContent>
      </Tooltip>
      {chip.removable !== false && !uploading && (
        <button
          type="button"
          aria-label={tx('حذف', 'Delete')}
          onClick={chip.onRemove}
          className="absolute end-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity duration-[120ms] group-focus-within/tile:opacity-100 group-hover/tile:opacity-100 active:scale-[0.96] [@media(hover:none)]:opacity-100"
        >
          <Icon name="x" size={12} />
        </button>
      )}
    </m.li>
  )
}
