// Minimal component instance tracking.
// Components are identified by their position in the render pass, which lets
// values created with signal() survive re-renders.
let root = createInstance(null)
let currentComponent = null
let passDepth = 0
let rootStarted = false

function createInstance(component) {
  return {
    component,
    hooks: [],
    hookIndex: 0,
    children: new Map(),
    childIndex: 0
  }
}

export function beginPass() {
  passDepth++
}

export function endPass() {
  if (--passDepth > 0) return

  rootStarted = false
}

export function enterComponent(component) {
  if (passDepth === 0) {
    beginPass()
    queueMicrotask(endPass)
  }

  if (!currentComponent && !rootStarted) {
    root.childIndex = 0
    rootStarted = true
  }

  const parent = currentComponent ?? root
  const index = parent.childIndex++
  let instance = parent.children.get(index)

  if (!instance || instance.component !== component) {
    instance = createInstance(component)
    parent.children.set(index, instance)
  } else {
    instance.hookIndex = 0
    instance.childIndex = 0
  }

  const previous = currentComponent
  currentComponent = instance

  return previous
}

export function exitComponent(previous) {
  currentComponent = previous
}

export function useHook(factory) {
  if (!currentComponent) return factory()

  const index = currentComponent.hookIndex++
  const { hooks } = currentComponent

  if (!(index in hooks)) hooks[index] = { value: factory() }

  return hooks[index].value
}

export function createRef(initialValue) {
  return useHook(() => ({ current: initialValue }))
}
