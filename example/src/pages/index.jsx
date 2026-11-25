import AboutPage from './about/index.jsx'
import HomePage from './home/index.jsx'
import NotFound from './not-found.jsx'

const routes = { '/': HomePage, '/about': AboutPage }

export default function Pages() {
  const path = location.hash.slice(1) || '/'
  const Page = routes[path] ?? NotFound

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
