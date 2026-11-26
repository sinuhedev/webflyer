import { Counter } from 'components'
import { signal } from 'webflyer'

export default function HomePage() {
  const state = signal(0)

  return (
    <>
      <h1>Hello, World!</h1>

      <Counter value={state.value} onClick={() => state.value++} />
    </>
  )
}
