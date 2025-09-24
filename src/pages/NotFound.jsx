import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section style={{textAlign:'center', padding:'48px 0'}}>
      <h1 className="section-title">404</h1>
      <p style={{opacity:.8}}>This page took a wrong turn.</p>
      <Link className="btn" to="/">Back Home</Link>
    </section>
  )
}
