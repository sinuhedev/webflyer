export const SVG_NS = 'http://www.w3.org/2000/svg'
export const PRESERVE_CHILDREN = Symbol('preserveChildren')

export function createSvgElement(tag) {
  return document.createElementNS(SVG_NS, tag)
}

const svgCache = new Map()

function loadSvg(src) {
  let pending = svgCache.get(src)

  if (!pending) {
    pending = fetch(src).then((response) => response.text())
    svgCache.set(src, pending)
  }

  return pending
}

function paintSvg(el, text) {
  const svg = new DOMParser().parseFromString(text, 'image/svg+xml')
    .documentElement

  for (const { name, value } of svg.attributes) {
    if (name !== 'width' && name !== 'height') el.setAttribute(name, value)
  }

  el.replaceChildren(...svg.children)
}

export function Svg({ src, width, height, ...props }) {
  return (
    <svg
      ref={(el) => {
        el[PRESERVE_CHILDREN] = true
        loadSvg(src).then((text) => paintSvg(el, text))
      }}
      width={width}
      height={height ?? width}
      {...props}
    />
  )
}
