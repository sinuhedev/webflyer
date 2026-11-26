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

function freeze(value) {
  if (!isJson(value) || Object.isFrozen(value)) return value

  Object.freeze(value)
  for (const key of Object.keys(value)) freeze(value[key])
  return value
}

function immutable(value) {
  if (!isJson(value)) return value
  return freeze(JSON.parse(JSON.stringify(value)))
}

function same(a, b) {
  if (Object.is(a, b)) return true
  if (!isJson(a) || !isJson(b)) return false
  return JSON.stringify(a) === JSON.stringify(b)
}

function createSignal(initial) {
  let value = immutable(initial)
  const subs = new Set()

  function setValue(next) {
    const prepared = immutable(typeof next === 'function' ? next(value) : next)
    if (same(prepared, value)) return

    value = prepared
    for (const run of [...subs]) run()
  }

  const signal = {
    get value() {
      if (current) {
        subs.add(current)
        current.deps.add(subs)
      }
      return value
    },
    set value(next) {
      setValue(next)
    },
    peek() {
      return value
    },
    toString() {
      return String(value)
    },
    toJSON() {
      return value
    },
    *[Symbol.iterator]() {
      yield signal.value
      yield setValue
    }
  }

  return signal
}

export function signal(initial) {
  return useHook(() => createSignal(initial))
}

export function effect(fn) {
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
  run()
  return run
}

export function computed(fn) {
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
