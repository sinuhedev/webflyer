import { lazy } from 'webflyer'
import NotFound from './not-found.jsx'

const routes = {
  home: lazy(() => import('./home/index.jsx')),
  about: lazy(() => import('./about/index.jsx'))
}

export function resolvePage(hash = window.location.hash) {
  const [pathname] = hash.split('?')

  const normalizeHash = ['', '#/'].includes(pathname) ? '#/home' : pathname
  const path = normalizeHash.substring(2).split('/').filter(Boolean)

  return routes[path] ?? NotFound
}

export default function Pages() {
  const Page = resolvePage()

  return (
    <>
      <nav>
        <a href="#/">Inicio</a> | <a href="#/about">Acerca</a> |
        <a href="#/not-found">Not Found</a>
      </nav>
      <Page />
    </>
  )
}
