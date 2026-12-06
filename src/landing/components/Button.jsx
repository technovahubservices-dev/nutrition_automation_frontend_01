export default function Button({ children, href = '#assessment', secondary = false }) {
  return <a className={`button ${secondary ? 'button-secondary' : ''}`} href={href}>{children}</a>
}
