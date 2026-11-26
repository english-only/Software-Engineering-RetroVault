function GameCard({ game }) {
  return (
    <article className="game-card">
      <h3 className="game-card-title">{game.Game}</h3>
      <p className="game-card-meta">
        {game.Year} · {game.Dev}
      </p>
      <p className="game-card-genre">{game.Genre}</p>

      {game.GameLink && (
        <a
        href={game.GameLink}
        className="game-card-link" 
        target="_blank"
        rel="noreferrer"
       
        >
            Wikipedia
            <span className="visually-hidden">
                {''}
                article for {game.Game} 
            </span>
        </a>
      )}
      </article>
  );
}

export default GameCard;