import { Button } from 'components'
import { useCx, useEffect } from 'webflyer'

export default function MyContextPage() {
  const { context } = useCx()

  useEffect(() => {
    context.value = { ...context.peek(), num: 200 }
  })

  return (
    <section>
      <Button onClick={() => context.value.num++}>Increment</Button>
      <Button onClick={() => context.value.num--}>Decrement</Button>
    </section>
  )
}
