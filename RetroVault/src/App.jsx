import { useState } from 'react';
import './App.css';

const pages = ['Home', 'Catalogue', 'About'];

function App() {
  const [currentPage, setCurrentPage] = useState('Home');

  return (
    <div className="app-container">
      <header className="site-header">
        <a
          href="#home"
          className="brand"
          onClick={() => setCurrentPage('Home')}
        >
          RetroVault
        </a>

        <nav aria-label="Main navigation">
          {pages.map((page) => (
            <button
              key={page}
              className={
                currentPage === page
                  ? 'nav-link active'
                  : 'nav-link'
              }
              onClick={() => setCurrentPage(page)}
              type="button"
              aria-current={
                currentPage === page ? 'page' : undefined
              }
            >
              {page}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {currentPage === 'Home' && (
          <section className="hero">
            <h1 className="hero-title">
              Welcome to RetroVault
            </h1>

            <p className="hero-description">
              Your ultimate destination for retro gaming and nostalgia.
            </p>

            <button
              className="primary-button"
              onClick={() => setCurrentPage('Catalogue')}
            >
              Explore the Catalogue
            </button>
          </section>
        )}

        {currentPage === 'Catalogue' && (
          <section className="catalogue">
            <h2 className="catalogue-title">Catalogue</h2>
            
            <p className="catalogue-description">
              Discover our extensive collection of retro games and memorabilia.
            </p>
          </section>
        )}

        {currentPage === 'About' && (
          <section className="about">
            <h2 className="about-title">About RetroVault</h2>

            <p className="about-description">
              Learn more about our mission to preserve and celebrate
              retro gaming culture.
            </p>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <p>RetroVault - A retro gaming catalogue</p>
      </footer>
    </div>
  );
}

export default App;