import { effect } from 'webflyer'
import Pages, { listenHashChange } from './pages/index.jsx'

const root = document.getElementById('root')

const rerender = effect(() => {
  root.replaceChildren(<Pages />)
})

listenHashChange(rerender)
