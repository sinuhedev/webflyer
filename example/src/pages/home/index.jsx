import { Counter } from 'components'
import { effect, signal } from 'webflyer'

export default function HomePage() {
  const state = signal({ data: 0 })

  return (
    <>
      <h1>Hello, World!</h1>

      <Counter
        value={state.value.data}
        onClick={() => {
          state.value.data++
        }}
      />
    </>
  )
}
