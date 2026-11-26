import { Counter } from 'components'
import { signal } from 'webflyer'

export default function HomePage() {
  const state = signal({ hola: 0 })

  return (
    <>
      <h1>Hello, World!</h1>

      <Counter
        value={state.value.hola}
        onClick={() => {
          state.value = {
            ...state.value,
            hola: state.value.hola + 1
          }
        }}
      />
    </>
  )
}
