function getGenreFamily(genre) {
  const family = String(genre).split('/')[0].toLowerCase().trim();

  if (family === 'sport') return 'sports';
  if (family === 'role playing' || family === 'role-playing') return 'rpg';
  if (family === 'board game') return 'party';

  return family;
}

function SourceLink({ url, children }) {
  if (!url) {
    return <span className="game-card-source-plain">{children}</span>;
  }

  return (
    <a
      className="game-card-source"
      href={url}
      target="_blank"
      rel="noreferrer"
    >
      {children}
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

function GameCard({ game }) {
  return (
    <article className="game-card" data-genre={getGenreFamily(game.Genre)}>
      <h3 className="game-card-title">{game.Game}</h3>

      <p className="game-card-meta">{game.Year}</p>
      <p className="game-card-genre">{game.Genre}</p>

      <dl className="game-card-facts">
        <dt>Developer</dt>
        <dd>
          <SourceLink url={game.DevLink}>{game.Dev}</SourceLink>
        </dd>

        <dt>Publisher</dt>
        <dd>
          <SourceLink url={game.PublisherLink}>{game.Publisher}</SourceLink>
        </dd>
      </dl>

      {game.GameLink && (
        <a
          className="game-card-link"
          href={game.GameLink}
          target="_blank"
          rel="noreferrer"
        >
          Wikipedia
          <span className="visually-hidden">
            {' '}
            article for {game.Game} (opens in a new tab)
          </span>
        </a>
      )}
    </article>
  );
}

export default GameCard;
