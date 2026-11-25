import { signal } from 'webflyer'

export default function Counter() {
  const count = signal(0)

  return (
    <button type="button" onClick={() => count.value++}>
      Clicks: {count}
    </button>
  )
}
