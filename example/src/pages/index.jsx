import { Button } from 'components'
import { context, Link, signal } from 'webflyer'
import EnvPage from './env/index.jsx'
import HomePage from './home/index.jsx'
import IconsPage from './icons/index.jsx'
import ImagesPage from './images/index.jsx'
import MockApiPage from './mockapi/index.jsx'
import MyContextPage from './my-context/index.jsx'
import NotFoundPage from './not-found.jsx'
import SearchParamsPage from './search-params/index.jsx'
import SubpageHelloPage from './subpage/hello/index.jsx'
import TranslatePage from './translate/index.jsx'
import ViewTransitionPage from './view-transition/index.jsx'

const routes = {
  home: HomePage,
  env: EnvPage,
  icons: IconsPage,
  images: ImagesPage,
  mockapi: MockApiPage,
  'my-context': MyContextPage,
  'search-params': SearchParamsPage,
  'subpage/hello': SubpageHelloPage,
  translate: TranslatePage,
  'view-transition': ViewTransitionPage,
  notFound: NotFoundPage
}

function getLocation() {
  const [pathname, search = ''] = window.location.hash.split('?')

  const queryString = Object.fromEntries(new URLSearchParams(search))

  let path = ['', '#/'].includes(pathname) ? '#/home' : pathname
  path = path.substring(2).split('/').filter(Boolean).join('/')

  return {
    queryString,
    path
  }
}

export default function Pages() {
  const { path, queryString } = getLocation()

  const state = signal({
    loading: false,
    num: 2087
  })

  context({ context: state })

  const Page = routes[path] ?? routes.notFound

  return (
    <>
      <header
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '20px',
          margin: '20px'
        }}
      >
        <Button onClick={() => state.value.num++}>Increment</Button>
        <Button onClick={() => state.value.num--}>Decrement</Button>

        <span style={{ margin: '20px' }}>{state.value.num} </span>
      </header>

      <aside className="m-2">
        <a href="/" className="mr-2">
          /
        </a>
        <a href="#/env" className="mr-2">
          /env
        </a>
        <a href="#/" className="mr-2">
          /home
        </a>
        <a href="#/icons" className="mr-2">
          /icons
        </a>
        <a href="#/images" className="mr-2">
          /images
        </a>
        <a href="#/mockapi" className="mr-2">
          /mockapi
        </a>
        <a href="#/my-context" className="mr-2">
          /my-context
        </a>
        <Link
          href="#/search-params"
          value={{ id: 1, user: 'Sinuhe' }}
          className="mr-2"
        >
          /search-params
        </Link>
        <a href="#/subpage/hello" className="mr-2">
          /subpage/hello
        </a>
        <a href="#/translate" className="mr-2">
          /translate
        </a>
        <a href="#/view-transition" className="mr-2">
          /view-transition
        </a>

        <a href="#/not-found" className="mr-2">
          Not Found
        </a>
      </aside>

      <Page qs={queryString} />
    </>
  )
}
