// Embedded-only HMR bridge for the shell: reports updates, quiets Vite's overlay and
// outlines what an update changed. Does nothing when the preview is opened top-level.
import type { FromPreview, ToPreview } from '../../shared/selector-protocol.ts'
import type { Item } from './reduce.ts'

import { changedKeys, reduce, signature } from './reduce.ts'

const BLUE = '37,99,235'
const QUIET = 150
const CAP = 1500
const LEG = 970
const SKIP =
  'script,style,link,vite-error-overlay,[data-sketch-overlay],[data-sketch-live]'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const post = (message: FromPreview) => window.parent.postMessage(message, '*')

// Elements keyed by their tag path, so a remount that rebuilds the same markup matches itself.
function snapshot() {
  const sigs = new Map<string, string>()
  const nodes = new Map<string, Element>()
  const visit = (el: Element, key: string) => {
    if (sigs.size > 6000) return
    const text = [...el.childNodes]
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent?.trim())
      .join(' ')
      .trim()
    sigs.set(
      key,
      signature(
        text,
        el.getAttribute('class') ?? '',
        el.getAttribute('aria-label'),
      ),
    )
    nodes.set(key, el)
    ;[...el.children].forEach((child, i) => {
      if (!child.matches(SKIP)) visit(child, `${key}/${child.tagName}${i}`)
    })
  }
  visit(document.body, 'body')
  return { sigs, nodes }
}

function start() {
  let updates = 0
  let enabled = true
  let before: Map<string, string> | undefined
  let observer: MutationObserver | undefined
  let armed = false
  let quietTimer = 0
  let capTimer = 0
  let layer: HTMLElement | undefined

  function clearLayer() {
    layer?.remove()
    layer = undefined
  }

  // Breathing room so the outline does not sit on the text.
  const PAD = 4
  function draw(
    box: Item<Element>['box'],
    radius: string,
    glow: boolean,
    pulse: number,
  ) {
    const node = document.createElement('div')
    node.style.cssText = glow
      ? `position:fixed;inset:0;opacity:0;box-shadow:inset 0 0 0 2px rgba(${BLUE},.55),inset 0 0 48px rgba(${BLUE},.28);`
      : `position:fixed;left:${box.left - PAD}px;top:${box.top - PAD}px;width:${box.right - box.left + 2 * PAD}px;height:${box.bottom - box.top + 2 * PAD}px;opacity:0;box-sizing:border-box;border-radius:${Math.max((parseFloat(radius) || 0) + PAD, 6)}px;outline:1.5px solid rgb(${BLUE});outline-offset:-1.5px;background:rgba(${BLUE},.1);box-shadow:0 0 0 1px rgba(255,255,255,.3);`
    const ease = 'cubic-bezier(0.23, 1, 0.32, 1)'
    const frames: Keyframe[] = [{ opacity: 0, offset: 0 }]
    for (let i = 0; i < pulse; i++) {
      const at = (ms: number) => (i * LEG + ms) / (pulse * LEG)
      frames.push(
        { opacity: 1, offset: at(120), easing: ease },
        { opacity: 1, offset: at(470) },
        { opacity: 0, offset: at(LEG), easing: ease },
      )
    }
    node.animate(frames, { duration: pulse * LEG, fill: 'both' })
    return node
  }

  function show(items: Item<Element>[]) {
    const width = innerWidth
    const height = innerHeight
    const result = reduce(
      items,
      (a, b) => a !== b && a.contains(b),
      width,
      height,
    )
    if (result.mode === 'none') return
    const pulse = reduced() ? 1 : 2
    clearLayer()
    const mine = (layer = document.createElement('div'))
    mine.dataset.sketchLive = ''
    mine.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:2147483646;'
    if (result.mode === 'glow')
      mine.append(
        draw(
          { left: 0, top: 0, right: width, bottom: height },
          '0',
          true,
          pulse,
        ),
      )
    else
      for (const { el, box } of result.items)
        mine.append(draw(box, getComputedStyle(el).borderRadius, false, pulse))
    document.documentElement.append(mine)
    setTimeout(() => mine === layer && clearLayer(), pulse * LEG + 50)
  }

  function settle() {
    clearTimeout(quietTimer)
    clearTimeout(capTimer)
    observer?.disconnect()
    observer = undefined
    armed = false
    const prior = before
    before = undefined
    // The selector recomputes its pins on resize; the DOM moved without a remount.
    window.dispatchEvent(new Event('resize'))
    if (!enabled || !prior) return
    const { sigs, nodes } = snapshot()
    const items = changedKeys(prior, sigs).map((key) => {
      const r = nodes.get(key)!.getBoundingClientRect()
      return {
        el: nodes.get(key)!,
        box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom },
      }
    })
    show(items)
  }

  // The demo shows a loading box while its module reloads; wait for the real content.
  const arm = (ms: number) => {
    clearTimeout(quietTimer)
    quietTimer = window.setTimeout(
      () =>
        document.querySelector('[data-sketch-loading]') ? arm(QUIET) : settle(),
      ms,
    )
  }

  function open() {
    if (observer) return
    before = snapshot().sigs
    observer = new MutationObserver(() => armed && arm(QUIET))
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    })
    capTimer = window.setTimeout(settle, 5000)
  }

  const hot = import.meta.hot
  hot?.on('vite:beforeUpdate', open)
  hot?.on('vite:afterUpdate', () => {
    updates++
    post({ type: 'sketch:hmr', phase: 'update', updates })
    open()
    armed = true
    clearTimeout(capTimer)
    capTimer = window.setTimeout(settle, CAP)
    arm(QUIET)
  })
  hot?.on('vite:error', () =>
    post({ type: 'sketch:hmr', phase: 'error', updates }),
  )
  hot?.on('vite:beforeFullReload', () =>
    post({ type: 'sketch:hmr', phase: 'reload', updates }),
  )
  hot?.on('vite:ws:disconnect', () =>
    post({ type: 'sketch:hmr', phase: 'disconnected', updates }),
  )

  window.addEventListener('scroll', clearLayer, true)
  window.addEventListener('message', (event) => {
    if (
      event.source !== window.parent ||
      !event.data ||
      typeof event.data !== 'object'
    )
      return
    const message = event.data as ToPreview
    if (message.type === 'sketch:flash') {
      enabled = !!message.enabled
      if (!enabled) clearLayer()
    } else if (message.type === 'sketch:quiet') {
      document.getElementById('sketch-live-quiet')?.remove()
      if (message.quiet) {
        const style = document.createElement('style')
        style.id = 'sketch-live-quiet'
        style.textContent = 'vite-error-overlay{display:none!important}'
        document.head.append(style)
      }
    }
  })
}

if (window.parent !== window) start()
