import { Button } from 'components'

export default function Counter({ value, onClick = () => {} }) {
  return <Button onClick={onClick}>Clicks: {value}</Button>
}
