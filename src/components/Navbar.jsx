import { useState } from "react";

export default function Navbar({ searchQuery, onSearchQueryChange, onSearchSubmit }) {
  const [inputValue, setInputValue] = useState(searchQuery);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchSubmit(inputValue);
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    onSearchQueryChange(e.target.value);
  };

  return (
    <nav className="navbar" style={{ padding: "16px", background: "#0f0f23", color: "white" }}>
      <div className="container">
        <h1>Trendy</h1>
        <form onSubmit={handleSubmit} className="search-container">
          <input
            type="text"
            placeholder="Search movies or TV shows..."
            value={inputValue}
            onChange={handleInputChange}
            className="search-input"
          />
          <button type="submit" className="search-btn" disabled={!inputValue.trim()}>
            Search
          </button>
        </form>
      </div>
    </nav>
  );
}