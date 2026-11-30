import { useState } from 'react';
import GameCard from '../components/GameCard';
import games from '../Database/Database.json';

function Catalogue() {
  const [query, setQuery] = useState('');

  const results = games.filter((game) =>
    game.Game.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <section className="catalogue" aria-labelledby="catalogue-heading">
      <div className="catalogue-header">
        <p className="catalogue-subtitle">Nintendo 64 collection</p>
        <h2 className="catalogue-title" id="catalogue-heading">
          Game Catalogue
        </h2>
        <p className="catalogue-description">
          Discover the extensive collection of Retro Games and Media Memories.
          Use the search bar below to find your favorite games and explore
          their details.
        </p>
      </div>

      <div className="search-row">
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
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
          />
        </div>

        <p className="result-count" role="status">
          {results.length} {results.length === 1 ? 'game' : 'games'}
        </p>
      </div>

      {results.length > 0 ? (
        <ul className="game-grid">
          {results.map((game) => (
            <li className="game-grid-item" key={game.Game}>
              <GameCard game={game} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <p>No games match “{query}”.</p>
          <button
            className="primary-button"
            type="button"
            onClick={() => setQuery('')}
          >
            Clear Search
          </button>
        </div>
      )}
    </section>
  );
}

export default Catalogue;
