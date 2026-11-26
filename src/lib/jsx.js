import { enterComponent, exitComponent } from './hooks.js'
import { createSvgElement, PRESERVE_CHILDREN, SVG_NS } from './svg.js'

const TAG = Symbol('tag')
const PROPS = Symbol('props')
const LISTENERS = Symbol('listeners')

function h(tag, props, ...children) {
  props ??= {}

  if (typeof tag === 'function') {
    const previous = enterComponent(tag)

    try {
      return tag({ ...props, children })
    } finally {
      exitComponent(previous)
    }
  }

  const el = tag === 'svg' ? createSvgElement(tag) : document.createElement(tag)

  el[TAG] = tag
  applyProps(el, props)
  appendChildren(el, children)

  return el
}

function applyProps(el, props) {
  el[LISTENERS] = new Map()

  const ref = props.ref
  if (typeof ref === 'function') ref(el)
  else if (ref != null) ref.current = el

  setProps(el, {}, props)
}

function setProps(el, previous, props) {
  const listeners = el[LISTENERS]

  for (const [key, entry] of listeners) {
    if (props[key] !== entry.listener) {
      el.removeEventListener(entry.type, entry.listener)
      listeners.delete(key)
    }
  }

  for (const key of Object.keys(previous)) {
    if (key in props || key === 'ref' || key.startsWith('on')) continue

    if (key === 'style') {
      if (previous[key] && typeof previous[key] === 'object') {
        for (const name of Object.keys(previous[key])) el.style[name] = ''
      }
    } else if (key === 'className') {
      el.removeAttribute('class')
    } else {
      el.removeAttribute(key)
    }
  }

  for (const [key, value] of Object.entries(props)) {
    if (key === 'ref' || value === previous[key]) continue

    if (key.startsWith('on') && typeof value === 'function') {
      const type = key.slice(2).toLowerCase()
      el.addEventListener(type, value)
      listeners.set(key, { type, listener: value })
    } else if (key === 'style' && typeof value === 'object') {
      Object.assign(el.style, value)
    } else if (key === 'className') {
      el.setAttribute('class', value)
    } else if (value === true) {
      el.setAttribute(key, '')
    } else if (value === false || value == null) {
      el.removeAttribute(key)
    } else {
      el.setAttribute(key, value)
    }
  }

  el[PROPS] = props
}

function appendChildren(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false || child === true) continue

    const node =
      child instanceof Node ? child : document.createTextNode(String(child))

    parent.append(inSvgNamespace(node, parent))
  }
}

function inSvgNamespace(node, parent) {
  if (parent.namespaceURI !== SVG_NS) return node
  if (parent.localName === 'foreignObject') return node
  if (node.nodeType !== 1 || node.namespaceURI === SVG_NS) return node

  const el = createSvgElement(node[TAG] ?? node.localName)

  el[TAG] = node[TAG] ?? node.localName
  applyProps(el, node[PROPS] ?? {})
  appendChildren(el, [...node.childNodes])

  return el
}

function sameNode(prev, next) {
  if (prev.nodeType !== next.nodeType) return false
  if (prev.nodeType === 3) return true

  return (
    prev.localName === next.localName && prev.namespaceURI === next.namespaceURI
  )
}

function patch(prev, next) {
  if (prev === next) return true
  if (!sameNode(prev, next)) return false

  if (prev.nodeType === 3) {
    if (prev.data !== next.data) prev.data = next.data
    return true
  }

  setProps(prev, prev[PROPS] ?? {}, next[PROPS] ?? {})

  if (!prev[PRESERVE_CHILDREN] && !next[PRESERVE_CHILDREN]) {
    patchChildren(prev, [...next.childNodes])
  }

  return true
}

function patchChildren(parent, nodes) {
  const current = [...parent.childNodes]

  for (let index = 0; index < Math.max(current.length, nodes.length); index++) {
    const prev = current[index]
    const next = nodes[index]

    if (next == null) {
      prev?.remove()
    } else if (!prev) {
      parent.append(next)
    } else if (!patch(prev, next)) {
      prev.replaceWith(next)
    }
  }
}

function Fragment({ children }) {
  const frag = document.createDocumentFragment()
  appendChildren(frag, children)
  return frag
}

export function render(parent, node) {
  const nodes = node?.nodeType === 11 ? [...node.childNodes] : [node]

  patchChildren(parent, nodes.filter(Boolean))
}

globalThis.h = h
globalThis.Fragment = Fragment
