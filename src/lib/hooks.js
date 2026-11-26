// Minimal component instance tracking.
// Components are identified by their position in the render pass, which lets
// values created with signal() survive re-renders.
let root = createInstance(null, null)
let currentComponent = null
let passDepth = 0
let rootStarted = false

function createInstance(component, parent) {
  return {
    component,
    parent,
    hooks: [],
    hookIndex: 0,
    children: new Map(),
    childIndex: 0,
    contexts: new Map()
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
    instance = createInstance(component, parent)
    parent.children.set(index, instance)
  } else {
    instance.parent = parent
    instance.hookIndex = 0
    instance.childIndex = 0
    instance.contexts.clear()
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

export function useRef(initialValue) {
  return useHook(() => ({ current: initialValue }))
}

export function createContext(defaultValue) {
  function Context(props) {
    const value = 'value' in props ? props.value : props
    const isJsx = currentComponent?.component === Context
    const target = isJsx
      ? currentComponent.parent ?? currentComponent
      : currentComponent

    if (target) target.contexts.set(Context, value)
    return null
  }

  Context.defaultValue = defaultValue
  return Context
}

export function useContext(context) {
  let instance = currentComponent

  while (instance) {
    if (instance.contexts.has(context)) return instance.contexts.get(context)
    instance = instance.parent
  }

  return context.defaultValue
}
