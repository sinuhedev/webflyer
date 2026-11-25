import { env, startViewTransition } from 'utils'
import { Link, lazy } from 'webflyer'

const routes = {
  home: lazy(() => import('./home/index.jsx')),
  env: lazy(() => import('./env/index.jsx')),
  icons: lazy(() => import('./icons/index.jsx')),
  images: lazy(() => import('./images/index.jsx')),
  mockapi: lazy(() => import('./mockapi/index.jsx')),
  'my-context': lazy(() => import('./my-context/index.jsx')),
  'search-params': lazy(() => import('./search-params/index.jsx')),
  'subpage/hello': lazy(() => import('./subpage/hello/index.jsx')),
  translate: lazy(() => import('./translate/index.jsx')),
  'view-transition': lazy(() => import('./view-transition/index.jsx')),
  notFound: lazy(() => import(`./not-found.jsx`))
}

function getPath(hash = window.location.hash) {
  const [pathname] = hash.split('?')
  return ['', '#/'].includes(pathname) ? '#/home' : pathname
}

function resolvePage(hash = window.location.hash) {
  const path = getPath(hash).substring(2).split('/').filter(Boolean).join('/')

  return routes[path] ?? routes.notFound
}

let currentPath = getPath()

function onHashChange(rerender) {
  const hash = window.location.hash
  const path = getPath(hash)

  if (path === currentPath) {
    rerender()
    return
  }

  currentPath = path
  const pageRef = document.querySelector('.page-transition')

  startViewTransition(
    async () => {
      if (hash !== window.location.hash) return

      await resolvePage(hash).preload?.()

      if (hash !== window.location.hash) return

      rerender()
    },
    pageRef,
    env.VIEW_TRANSITION_NAME
  )
}

export function listenHashChange(rerender) {
  window.addEventListener('hashchange', () => onHashChange(rerender))
}

export default function Pages() {
  const [, search = ''] = window.location.hash.split('?')
  const queryString = Object.fromEntries(new URLSearchParams(search))

  const Page = resolvePage()

  return (
    <>
      <header style="display: flex; gap: 20px; margin: 20px "></header>

      <aside class="m-2">
        <a href="/" class="mr-2">
          /
        </a>
        <a href="#/" class="mr-2">
          /home
        </a>
        <a href="#/env" class="mr-2">
          /env
        </a>
        <a href="#/my-context" class="mr-2">
          /my-context
        </a>
        <a href="#/mockapi" class="mr-2">
          /mockapi
        </a>
        <Link
          href="#/search-params"
          value={{ id: 1, user: 'Sinuhe' }}
          class="mr-2"
        >
          /search-params
        </Link>
        <a href="#/subpage/hello" class="mr-2">
          /subpage/hello
        </a>
        <a href="#/translate" class="mr-2">
          /translate
        </a>
        <a href="#/view-transition" class="mr-2">
          /view-transition
        </a>
        <a href="#/images" class="mr-2">
          /images
        </a>
        <a href="#/icons" class="mr-2">
          /icons
        </a>
        <a href="#/not-found" class="mr-2">
          Not Found
        </a>
      </aside>

      <main class="page-transition">
        <Page qs={queryString} />
      </main>
    </>
  )
}
