import { effect } from 'webflyer'
import Pages from './pages/index.jsx'

const rerender = effect(() => {
  document.getElementById('root').replaceChildren(<Pages />)
})

window.addEventListener('hashchange', rerender)
