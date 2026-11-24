const SIGNAL = Symbol('signal')
let activeEffect = null

export function isSignal(value) {
  return typeof value === 'object' && value !== null && value[SIGNAL] === true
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
    }
  }

  run.dispose = () => computation.dispose()

  if (activeEffect) activeEffect.children.add(computation)
  run()
  return run
}

export function signal(initial) {
  let value = initial
  const subscribers = new Set()

  const track = () => {
    if (!activeEffect) return
    subscribers.add(activeEffect)
    activeEffect.deps.add(subscribers)
  }

  return {
    [SIGNAL]: true,

    get value() {
      track()
      return value
    },

    set value(next) {
      if (Object.is(next, value)) return
      value = next
      for (const subscriber of [...subscribers]) subscriber.run()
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

export function computed(fn) {
  const out = signal(undefined)
  effect(() => {
    out.value = fn()
  })
  return out
}

globalThis.signal = signal
globalThis.computed = computed
globalThis.effect = effect
