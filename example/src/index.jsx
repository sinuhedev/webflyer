import { effect } from 'webflyer'
import Pages from './pages/index.jsx'

const root = document.getElementById('root')

const rerender = effect(() => {
  root.replaceChildren(<Pages />)
})

window.addEventListener('hashchange', rerender)
