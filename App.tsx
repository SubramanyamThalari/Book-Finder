import React, { useState } from "react";
import "./styles.css";

interface Book {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
}

function App() {
  const [query, setQuery] = useState<string>("");
  const [results, setResults] = useState<Book[]>([]);
  const [favorites, setFavorites] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  async function handleSearch() {
    if (!query) return;
    setLoading(true);
    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?title=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      const books: Book[] = data.docs.map((doc: any) => ({
        key: doc.key,
        title: doc.title,
        author_name: doc.author_name,
        first_publish_year: doc.first_publish_year,
        cover_i: doc.cover_i,
      }));
      setResults(books.slice(0, 12));
    } catch (err) {
      console.error("Error fetching books:", err);
    }
    setLoading(false);
  }

  function toggleFavorite(book: Book) {
    setFavorites((prev) =>
      prev.find((f) => f.key === book.key)
        ? prev.filter((f) => f.key !== book.key)
        : [...prev, book]
    );
  }

  return (
    <div className="app-container">
      <h1>📚 Book Finder</h1>
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search books by title..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button onClick={handleSearch} disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      <div className="grid">
        {results.map((book) => {
          const coverUrl = book.cover_i
            ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
            : "https://via.placeholder.com/150x220?text=No+Cover";
          return (
            <div key={book.key} className="card">
              <img src={coverUrl} alt={book.title} />
              <h2>{book.title}</h2>
              <p>{book.author_name?.join(", ") || "Unknown Author"}</p>
              <p>
                First Published: {book.first_publish_year || "Not available"}
              </p>
              <button onClick={() => toggleFavorite(book)}>
                {favorites.find((f) => f.key === book.key)
                  ? "❤️ Remove Favorite"
                  : "🤍 Add to Favorites"}
              </button>
            </div>
          );
        })}
      </div>

      {favorites.length > 0 && (
        <div>
          <h2>❤️ Favorites</h2>
          <div className="grid">
            {favorites.map((book) => (
              <div key={book.key} className="card">
                <h3>{book.title}</h3>
                <p>{book.author_name?.join(", ") || "Unknown Author"}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
