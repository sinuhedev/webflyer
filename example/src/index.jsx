import { effect, render } from 'webflyer'
import Pages from './pages/index.jsx'

const root = document.getElementById('root')

const rerender = effect(() => {
  render(root, <Pages />)
})

window.addEventListener('hashchange', rerender)
