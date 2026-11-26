import { createContext, useContext, useRef } from './hooks'
import { effect } from './signal'

function getVersion() {
  if (typeof document === 'undefined') return {}

  const content = document.querySelector('meta[name="version"]')?.content
  if (!content) return {}

  return Object.fromEntries(content.split(', ').map((item) => item.split('=')))
}

function css(...classNames) {
  return classNames
    .reduce((accumulator, currentValue) => {
      if (typeof currentValue === 'string') {
        accumulator.push(currentValue.trim())
      } else if (
        !Array.isArray(currentValue) &&
        typeof currentValue === 'object'
      ) {
        for (const e in currentValue) {
          if (currentValue[e]) accumulator.push(e.trim())
        }
      }
      return accumulator
    }, [])
    .filter((e) => e)
    .join(' ')
}

function Link({ children, href, value, ...props }) {
  const base = href ?? window.location.hash.split('?')[0]
  const query =
    value && Object.keys(value).length
      ? `?${new URLSearchParams(value).toString()}`
      : ''

  return (
    <a href={base + query} {...props}>
      {children}
    </a>
  )
}

function Svg({ src, width, height, ...props }) {
  const ref = useRef()

  effect(() => {
    fetch(src)
      .then((r) => r.text())
      .then((text) => {
        const svg = new DOMParser().parseFromString(
          text,
          'image/svg+xml'
        ).documentElement

        for (const { name, value } of svg.attributes) {
          if (name !== 'width' && name !== 'height')
            ref.current.setAttribute(name, value)
        }

        ref.current.replaceChildren(...svg.children)
      })
  }, [src, ref])

  return <svg ref={ref} width={width} height={height ?? width} {...props} />
}

const context = createContext()

function useCx() {
  const cx = useContext(context)

  return cx
}

export { context, css, getVersion, Link, Svg, useCx }
