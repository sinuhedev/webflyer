import { effect } from 'webflyer'
import Pages, { resolvePage } from './pages/index.jsx'
import { env, startViewTransition } from './utils'

const root = document.getElementById('root')

const rerender = effect(() => {
  root.replaceChildren(<Pages />)
})

function onHashChange() {
  const hash = window.location.hash

  startViewTransition(async () => {
    if (hash !== window.location.hash) return

    await resolvePage(hash).preload?.()

    if (hash !== window.location.hash) return

    rerender()
  }, root, env.VIEW_TRANSITION_NAME)
}

window.addEventListener('hashchange', onHashChange)

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    rerender.dispose()
    window.removeEventListener('hashchange', onHashChange)
  })

  import.meta.hot.accept()
}
