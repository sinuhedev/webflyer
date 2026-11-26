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

export function signal(initial) {
  return useHook(() => createSignal(initial))
}

function createSignal(initial) {
  let value = initial
  const subs = new Set()

  return {
    get value() {
      if (current) {
        subs.add(current)
        current.deps.add(subs)
      }
      return value
    },
    set value(next) {
      if (Object.is(next, value)) return
      value = next
      for (const run of [...subs]) run()
    },
    peek() {
      return value
    },
    toString() {
      return String(value)
    }
  }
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
