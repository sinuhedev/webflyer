import { enterComponent, exitComponent } from './hooks.js'

const SVG_NS = 'http://www.w3.org/2000/svg'
const TAG = Symbol('tag')
const PROPS = Symbol('props')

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

  const el =
    tag === 'svg'
      ? document.createElementNS(SVG_NS, tag)
      : document.createElement(tag)

  el[TAG] = tag
  applyProps(el, props)
  appendChildren(el, children)

  return el
}

function applyProps(el, props) {
  el[PROPS] = props

  for (const [key, value] of Object.entries(props)) {
    if (key === 'ref') {
      if (typeof value === 'function') value(el)
      else if (value != null) value.current = el
    } else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value)
    } else if (key === 'style' && typeof value === 'object') {
      Object.assign(el.style, value)
    } else if (key === 'className') {
      el.setAttribute('class', value)
    } else if (value === true) {
      el.setAttribute(key, '')
    } else if (value !== false && value != null) {
      el.setAttribute(key, value)
    }
  }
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

  const el = document.createElementNS(SVG_NS, node[TAG] ?? node.localName)

  el[TAG] = node[TAG] ?? node.localName
  applyProps(el, node[PROPS] ?? {})
  appendChildren(el, [...node.childNodes])

  return el
}

function Fragment({ children }) {
  const frag = document.createDocumentFragment()
  appendChildren(frag, children)
  return frag
}

globalThis.h = h
globalThis.Fragment = Fragment
