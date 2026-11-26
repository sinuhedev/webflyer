const cache = new Map()

function load(src) {
  if (!cache.has(src)) {
    cache.set(
      src,
      fetch(src)
        .then((response) => {
          if (!response.ok) throw new Error(`Svg: ${response.status} ${src}`)
          return response.text()
        })
        .then(
          (text) =>
            new DOMParser().parseFromString(text, 'image/svg+xml')
              .documentElement
        )
        .catch((error) => {
          cache.delete(src)
          throw error
        })
    )
  }

  return cache.get(src)
}

export function Svg({ ref, src, width, height, children, ...props }) {
  const attrs = {}

  if (width != null) attrs.width = width
  if (width != null || height != null) attrs.height = height ?? width

  const el = (
    <svg {...attrs} {...props}>
      {children}
    </svg>
  )

  if (typeof ref === 'function') ref(el)
  else if (ref) ref.current = el

  load(src)
    .then((svg) => {
      const source = svg.cloneNode(true)

      for (const { name, value } of source.attributes) {
        if (name !== 'width' && name !== 'height') {
          el.setAttribute(name, value)
        }
      }

      el.replaceChildren(...source.children)
    })
    .catch((error) => console.error(error))

  return el
}
