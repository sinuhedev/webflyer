import { beginPass, endPass, useHook } from './hooks.js'

const SIGNAL = Symbol('signal')
let activeEffect = null

const isObject = (value) => typeof value === 'object' && value !== null

const isPlainObject = (value) => {
  if (!isObject(value)) return false

  const prototype = Object.getPrototypeOf(value)

  return prototype === Object.prototype || prototype === null
}

const isReactive = (value) => Array.isArray(value) || isPlainObject(value)

function createSignal(initial) {
  const subscribers = new Set()
  const proxies = new WeakMap()
  const wrapped = new WeakSet()

  const track = () => {
    if (!activeEffect) return
    subscribers.add(activeEffect)
    activeEffect.deps.add(subscribers)
  }

  const notify = () => {
    for (const subscriber of [...subscribers]) subscriber.run()
  }

  const wrap = (value) => {
    if (!isReactive(value) || isSignal(value) || wrapped.has(value))
      return value

    let proxy = proxies.get(value)
    if (proxy) return proxy

    proxy = new Proxy(value, {
      get(target, key, receiver) {
        return wrap(Reflect.get(target, key, receiver))
      },

      set(target, key, next, receiver) {
        const previous = Reflect.get(target, key, receiver)
        if (!Reflect.set(target, key, next)) return false
        if (!Object.is(previous, next)) notify()
        return true
      },

      deleteProperty(target, key) {
        const existed = Object.hasOwn(target, key)
        if (!Reflect.deleteProperty(target, key)) return false
        if (existed) notify()
        return true
      }
    })

    proxies.set(value, proxy)
    wrapped.add(proxy)
    return proxy
  }

  let value = wrap(initial)

  return {
    [SIGNAL]: true,

    get value() {
      track()
      return value
    },

    set value(next) {
      next = wrap(next)
      if (Object.is(next, value)) return
      value = next
      notify()
    },

    peek() {
      return value
    },

    toString() {
      track()
      return String(value)
    }
  }
}

export function isSignal(value) {
  return typeof value === 'object' && value !== null && value[SIGNAL] === true
}
export function signal(initial) {
  return useHook(() => createSignal(initial))
}

export function effect(fn) {
  const deps = new Set()
  const children = new Set()
  let disposed = false

  const computation = {
    run,
    deps,
    children,

    dispose() {
      if (disposed) return
      disposed = true

      for (const subscribers of deps) subscribers.delete(computation)
      deps.clear()

      for (const child of [...children]) child.dispose()
      children.clear()
    }
  }

  function run() {
    if (disposed) return

    beginPass()

    for (const subscribers of deps) subscribers.delete(computation)
    deps.clear()

    for (const child of [...children]) child.dispose()
    children.clear()

    const previous = activeEffect
    activeEffect = computation
    try {
      fn()
    } finally {
      activeEffect = previous
      endPass()
    }
  }

  run.dispose = () => computation.dispose()

  if (activeEffect) activeEffect.children.add(computation)
  run()
  return run
}

export function computed(fn) {
  const out = signal(undefined)
  effect(() => {
    out.value = fn()
  })
  return out
}
