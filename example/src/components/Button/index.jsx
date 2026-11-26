import './style.css'

export default function Button({ children, ...params }) {
  return (
    <button type="button" class="ButtonComponent" {...params}>
      {children}
    </button>
  )
}
