import './style.css'

export default function Button({ children }) {
  return (
    <button type="button" class="ButtonComponent">
      {children}
    </button>
  )
}
