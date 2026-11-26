import { enterComponent, exitComponent } from './hooks.js'
import { signal } from './signals.js'

/**
 * Loads a component on demand and renders it once the module is available.
 * The returned component can be used anywhere a regular component is used.
 *
 * The returned component exposes a `preload()` method that resolves once the
 * module is loaded, which is useful to wait before starting a view transition.
 *
 * @param {() => Promise<{ default: Function } | Function>} loader
 * @returns {Function} a component
 */
export function lazy(loader) {
  const Page = signal(null)
  let promise

  function load() {
    if (promise) return promise

    promise = Promise.resolve()
      .then(loader)
      .then((module) => {
        const component = module?.default ?? module

        if (typeof component !== 'function') {
          throw new TypeError('lazy(): the loader must resolve to a component')
        }

        Page.value = component
        return component
      })
      .catch((error) => {
        console.error('lazy(): failed to load the component', error)
      })

    return promise
  }

  function Lazy(props) {
    const component = Page.value

    if (component) {
      const token = enterComponent(component)

      try {
        return component(props)
      } finally {
        exitComponent(token)
      }
    }

    load()
    return null
  }

  Lazy.preload = load

  return Lazy
}
