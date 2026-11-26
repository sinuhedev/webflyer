// Minimal component instance tracking.
// Components are identified by their position in the synchronous render pass,
// which lets values created with signal() survive re-renders.
let root = createInstance()
let current = null
let passDepth = 0
let rootStarted = false

function createInstance(component = null) {
  return {
    component,
    hooks: [],
    hookIndex: 0,
    children: new Map(),
    childIndex: 0
  }
}

function pruneChildren(instance) {
  for (const index of instance.children.keys()) {
    if (index >= instance.childIndex) instance.children.delete(index)
  }
}

export function beginPass() {
  passDepth++
}

export function endPass() {
  if (--passDepth > 0) return

  if (!rootStarted) return

  pruneChildren(root)
  root.childIndex = 0
  rootStarted = false
}

export function enterComponent(component) {
  let startedPass = false

  if (passDepth === 0) {
    beginPass()
    startedPass = true
  }

  if (current === null && !rootStarted) {
    root.childIndex = 0
    rootStarted = true
  }

  const parent = current ?? root
  const index = parent.childIndex++
  let instance = parent.children.get(index)

  if (instance && instance.component !== component) instance = null

  if (instance) {
    instance.hookIndex = 0
    instance.childIndex = 0
  } else {
    instance = createInstance(component)
    parent.children.set(index, instance)
  }

  const previous = current
  current = instance

  return { previous, startedPass }
}

export function exitComponent(token) {
  const instance = current

  if (instance) pruneChildren(instance)

  current = token.previous

  if (token.startedPass) endPass()
}

export function useHook(factory) {
  if (!current) return factory()

  const { hooks } = current
  const index = current.hookIndex++

  if (!(index in hooks)) hooks[index] = { value: factory() }

  return hooks[index].value
}
