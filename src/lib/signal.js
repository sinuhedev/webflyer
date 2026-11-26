let current = null

function cleanup(run) {
  for (const subs of run.deps) subs.delete(run)
  run.deps.clear()
  if (typeof run.dispose === 'function') run.dispose()
  run.dispose = undefined
}

export function signal(initial) {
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
    }
  }
}

export function effect(fn) {
  const run = () => {
    cleanup(run)
    const prev = current
    current = run
    try {
      run.dispose = fn()
    } finally {
      current = prev
    }
  }
  run.deps = new Set()
  run()
  return () => cleanup(run)
}

export function computed(fn) {
  const s = signal()
  effect(() => {
    s.value = fn()
  })
  return {
    get value() {
      return s.value
    },
    peek: s.peek
  }
}
