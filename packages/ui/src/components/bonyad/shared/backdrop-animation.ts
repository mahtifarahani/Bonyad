let checked = false

/**
 * UI SDK dims the page behind a sheet by animating its `::backdrop`. Older Firefox throws on that
 * (141 does, 159 does not), and the sheet stops half-way: no slide, no pull to close. There, and
 * only for that one call, which would throw anyway, the animation runs without an effect: the page
 * is dimmed at once and the sheet works.
 */
export function allowBackdropAnimation() {
  if (checked) return
  checked = true
  const { animate } = Element.prototype
  if (!animate) return
  try {
    const probe = document
      .createElement('div')
      .animate({ opacity: [0, 1] }, { pseudoElement: '::backdrop' })
    // Cancelling rejects `finished`; nobody else handles that rejection.
    probe.finished?.catch(() => {})
    probe.cancel()
  } catch {
    Element.prototype.animate = function (keyframes, options) {
      if (typeof options !== 'object' || options.pseudoElement !== '::backdrop')
        return animate.call(this, keyframes, options)
      const { pseudoElement: _, ...timing } = options
      return animate.call(this, [], timing)
    }
  }
}
