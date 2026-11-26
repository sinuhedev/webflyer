import { enterComponent, exitComponent } from './hooks.js'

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

  const el = document.createElement(tag)

  for (const [key, value] of Object.entries(props)) {
    if (key === 'ref' && typeof value === 'function') {
      value(el)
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

  appendChildren(el, children)
  return el
}

function Fragment({ children }) {
  const frag = document.createDocumentFragment()
  appendChildren(frag, children)
  return frag
}

function appendChildren(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false || child === true) continue
    parent.append(
      child instanceof Node ? child : document.createTextNode(String(child))
    )
  }
}

globalThis.h = h
globalThis.Fragment = Fragment
