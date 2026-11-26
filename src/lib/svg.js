import { useRef } from './hooks'
import { effect } from './signal'

export function Svg({ ref, src, width, height, ...props }) {
  ref ??= useRef()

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
