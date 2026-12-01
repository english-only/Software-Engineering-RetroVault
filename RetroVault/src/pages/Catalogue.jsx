import { useEffect, useState } from 'react';
import GameCard from '../components/GameCard';

// Absolute URL: with CORS allowed by the Flask file, the frontend does not
// need a Vite proxy, so there is one fewer config file to edit.
const API = 'http://localhost:5000/api';

function Catalogue() {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('');
  const [sort, setSort] = useState('title-asc');

  const [games, setGames] = useState([]);
  const [genres, setGenres] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/genres`).then((r) => r.json()).then(setGenres).catch(() => {});
  }, []);

  useEffect(() => {
    const [by, order] = sort.split('-');
    const params = new URLSearchParams({ sort: by, order });
    if (query.trim()) params.set('search', query.trim());
    if (genre) params.set('genre', genre);

    let stale = false;

    async function load() {
      setStatus('loading');
      try {
        const response = await fetch(`${API}/games?${params}`);
        if (!response.ok) throw new Error(`API returned ${response.status}`);
        const data = await response.json();
        if (stale) return;
        setGames(data);
        setStatus('ready');
      } catch (err) {
        if (stale) return;
        setError(err.message);
        setStatus('error');
      }
    }

    load();

    // Stops a slow earlier request overwriting a newer result.
    return () => {
      stale = true;
    };
  }, [query, genre, sort]);

  return (
    <section className="catalogue" aria-labelledby="catalogue-heading">
      <div className="catalogue-header">
        <p className="catalogue-subtitle">Nintendo 64 collection</p>
        <h2 className="catalogue-title" id="catalogue-heading">Game Catalogue</h2>
        <p className="catalogue-description">
          Discover the extensive collection of Retro Games and Media Memories.
          Use the search bar below to find your favorite games and explore
          their details.
        </p>
      </div>

      <div className="search-row">
        {/* Reuses .search-bar and .search-input, so no new CSS is needed. */}
        <div className="search-bar">
          <label htmlFor="game-search" className="search-label">
            Search games by Title
          </label>
          <input
            type="search"
            id="game-search"
            placeholder="Enter game title..."
            className="search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
          />
        </div>

        <div className="search-bar">
          <label htmlFor="genre-filter" className="search-label">Genre</label>
          <select
            id="genre-filter"
            className="search-input"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
          >
            <option value="">All genres</option>
            {genres.map((g) => (
              <option key={g.name} value={g.name}>
                {g.name} ({g.count})
              </option>
            ))}
          </select>
        </div>

        <div className="search-bar">
          <label htmlFor="sort-order" className="search-label">Sort by</label>
          <select
            id="sort-order"
            className="search-input"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="title-asc">Title A–Z</option>
            <option value="title-desc">Title Z–A</option>
            <option value="year-desc">Year, newest first</option>
            <option value="year-asc">Year, oldest first</option>
          </select>
        </div>

        <p className="result-count" role="status">
          {status === 'loading' && 'Loading…'}
          {status === 'ready' && `${games.length} ${games.length === 1 ? 'game' : 'games'}`}
        </p>
      </div>

      {status === 'error' && (
        <div className="empty-state">
          <p>Could not load the catalogue ({error}).</p>
          <p>Is the API running? python3 server/app.py</p>
        </div>
      )}

      {status === 'ready' && games.length > 0 && (
        <ul className="game-grid">
          {games.map((game) => (
            <li className="game-grid-item" key={game.id}>
              <GameCard game={game} />
            </li>
          ))}
        </ul>
      )}

      {status === 'ready' && games.length === 0 && (
        <div className="empty-state">
          <p>No games match your filters.</p>
          <button
            className="primary-button"
            type="button"
            onClick={() => { setQuery(''); setGenre(''); }}
          >
            Clear Filters
          </button>
        </div>
      )}
    </section>
  );
}

export default Catalogue;
