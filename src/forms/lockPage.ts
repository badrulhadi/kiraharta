/** Matches Tailwind's `lg`, where the bottom tabs become a sticky sidebar. */
const SIDEBAR = '(width >= 64rem)'

/** Stops the page behind a dialog from scrolling. Returns a function that undoes it. */
export function lockPage(): () => void {
  const root = document.documentElement
  const { body } = document
  const y = scrollY
  const scrollbar = innerWidth - root.clientWidth
  Object.assign(root.style, { overflow: 'hidden', overscrollBehavior: 'none' })
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
  // Safari on iPhone can still scroll a page with hidden overflow, so it is pinned too.
  // Pinning would move the sticky sidebar out of view.
  if (!matchMedia(SIDEBAR).matches) Object.assign(body.style, { position: 'fixed', top: `${-y}px`, left: '0', right: '0' })

  return () => {
    Object.assign(root.style, { overflow: '', overscrollBehavior: '' })
    Object.assign(body.style, { paddingRight: '', position: '', top: '', left: '', right: '' })
    scrollTo({ top: y, behavior: 'instant' })
  }
}
