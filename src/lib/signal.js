import { beginPass, endPass, useHook } from './hooks.js'

let current = null

function cleanup(run) {
  for (const subs of run.deps) subs.delete(run)
  run.deps.clear()

  if (typeof run.cleanup === 'function') {
    const cleanupFn = run.cleanup
    run.cleanup = undefined
    cleanupFn()
  }
}

function isJson(value) {
  if (value === null || typeof value !== 'object') return false
  if (Array.isArray(value)) return true

  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

function clone(value) {
  if (!isJson(value)) return value
  return JSON.parse(JSON.stringify(value))
}

function same(a, b) {
  if (Object.is(a, b)) return true
  if (!isJson(a) || !isJson(b)) return false
  return JSON.stringify(a) === JSON.stringify(b)
}

function createSignal(initial) {
  let raw = clone(initial)
  const subs = new Set()
  const proxyToRaw = new WeakMap()
  const rawToProxy = new WeakMap()

  function track() {
    if (!current) return
    subs.add(current)
    current.deps.add(subs)
  }

  function notify() {
    for (const run of [...subs]) run()
  }

  function toRaw(value) {
    return proxyToRaw.get(value) ?? value
  }

  function wrap(value) {
    if (!isJson(value)) return value

    const cached = rawToProxy.get(value)
    if (cached) return cached

    const proxy = new Proxy(value, {
      get(target, key, receiver) {
        track()
        return wrap(Reflect.get(target, key, receiver))
      },
      set(target, key, next) {
        const value = toRaw(next)
        if (same(Reflect.get(target, key), value)) return true
        Reflect.set(target, key, value)
        notify()
        return true
      },
      deleteProperty(target, key) {
        if (!Reflect.has(target, key)) return true
        Reflect.deleteProperty(target, key)
        notify()
        return true
      },
      has(target, key) {
        track()
        return Reflect.has(target, key)
      },
      ownKeys(target) {
        track()
        return Reflect.ownKeys(target)
      },
      getOwnPropertyDescriptor(target, key) {
        track()
        return Reflect.getOwnPropertyDescriptor(target, key)
      }
    })

    rawToProxy.set(value, proxy)
    proxyToRaw.set(proxy, value)
    return proxy
  }

  function setValue(next) {
    const value = clone(typeof next === 'function' ? next(raw) : next)
    if (same(value, raw)) return

    raw = value
    notify()
  }

  const signal = {
    get value() {
      track()
      return wrap(raw)
    },
    set value(next) {
      setValue(next)
    },
    peek() {
      return raw
    },
    toString() {
      return String(raw)
    },
    toJSON() {
      return raw
    },
    *[Symbol.iterator]() {
      yield signal.value
      yield setValue
    }
  }

  return signal
}

function createEffect(fn, immediate = true) {
  const run = () => {
    cleanup(run)

    beginPass()

    const prev = current
    current = run
    try {
      run.cleanup = fn()
    } finally {
      current = prev
      endPass()
    }
  }

  run.deps = new Set()
  run.dispose = () => cleanup(run)
  if (immediate) run()
  return run
}

function computed(fn) {
  return useHook(() => {
    const out = createSignal()

    effect(() => {
      out.value = fn()
    })

    return {
      get value() {
        return out.value
      },
      peek: out.peek
    }
  })
}

function effect(fn) {
  return createEffect(fn)
}

function signal(initial) {
  return useHook(() => createSignal(initial))
}

function useEffect(fn) {
  const holder = useHook(() => ({ fn, run: null, started: false }))

  holder.fn = fn
  holder.run ??= createEffect(() => holder.fn(), false)

  if (!holder.started) {
    holder.started = true
    queueMicrotask(holder.run)
  }

  return holder.run
}

function useRef(initialValue) {
  return useHook(() => ({ current: initialValue }))
}

export { computed, effect, signal, useEffect, useRef }
