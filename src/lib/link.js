export function Link({ children, href, value, ...props }) {
  const base = href ?? window.location.hash.split('?')[0]
  const query =
    value && Object.keys(value).length
      ? `?${new URLSearchParams(value).toString()}`
      : ''

  return (
    <a href={base + query} {...props}>
      {children}
    </a>
  )
}
