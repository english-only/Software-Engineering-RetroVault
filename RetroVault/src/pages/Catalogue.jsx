import { useState } from "react";
import GameCard from "../components/GameCard";
import games from "../Database/Database.json";

function Catalogue() {
  const [query, setQuery] = useState('');

  const results = games.filter((game) =>
    game.Game.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <section className="catalogue">
        <div className="catalogue-header">
            <h2 className="catalogue-title">
                Game Catalogue
            </h2>
            <p className="catalogue-description">
                Discover the extensive collection of Retro Games and Media Memories. Use the search bar below to find your favorite games and explore their details.
            </p>
        </div>
        <div className="search-row">
            <div className="search-bar">
                <label htmlFor="game-search" className="search-label">
                    Search games by Title 
                    </label> 
                    <input type="search" id="game-search" placeholder="Enter game title..." className="search-input" 
                    onChange={(event)} = { (event) => setQuery(event.target.value) }/>
            </div>
        </div>
    </section>
  );
}

export default Catalogue;
