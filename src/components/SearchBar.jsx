import { useState } from 'react'

export default function SearchBar({ onSearch }) {
  const [q, setQ] = useState('')
  return (
    <div className="searchbar" role="search">
      <input
        value={q}
        onChange={(e)=>setQ(e.target.value)}
        placeholder="Search movies (e.g., Oppenheimer)…"
        aria-label="Search movies"
      />
      <button className="btn" onClick={()=>onSearch(q.trim())}>Search</button>
    </div>
  )
}
