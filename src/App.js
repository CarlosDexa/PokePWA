import React, { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [pokemons, setPokemons] = useState([]);
  const [nextUrl, setNextUrl] = useState(null);
  const [prevUrl, setPrevUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const API_BASE = "https://pokeapi.co/api/v2/pokemon?limit=20";

  // Función para cargar Pokémon
  const fetchPokemons = async (url = API_BASE) => {
    try {
      setLoading(true);
      const res = await fetch(url);
      const data = await res.json();

      setNextUrl(data.next);
      setPrevUrl(data.previous);

      const details = await Promise.all(
        data.results.map(async (pokemon) => {
          const res = await fetch(pokemon.url);
          const detail = await res.json();
          return {
            id: detail.id,
            name: detail.name,
            image: detail.sprites.other["official-artwork"].front_default,
            type: detail.types[0].type.name,
          };
        })
      );
      setPokemons(details);
    } catch (err) {
      console.error("Error al cargar Pokémon:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPokemons();
  }, []);

  const handleNext = () => {
    if (nextUrl) {
      setCurrentPage(currentPage + 1);
      fetchPokemons(nextUrl);
    }
  };

  const handlePrev = () => {
    if (prevUrl) {
      setCurrentPage(currentPage - 1);
      fetchPokemons(prevUrl);
    }
  };

  return (
    <div className="App">
      <h1>Pokédex React ⚡</h1>

      {loading ? (
        <p className="loading">Cargando Pokémon...</p>
      ) : (
        <>
        <input
  type="text"
  placeholder="Buscar Pokémon..."
  onChange={(e) =>
    setPokemons((prev) =>
      prev.filter((p) =>
        p.name.toLowerCase().includes(e.target.value.toLowerCase())
      )
    )
  }
/>

          <div className="pokemon-grid">
            {pokemons.map((p) => (
              <div key={p.id} className="card">
                <img src={p.image} alt={p.name} />
                <h3>{p.name.toUpperCase()}</h3>
                <p className="type">Tipo: {p.type}</p>
              </div>
            ))}
          </div>

          <div className="pagination">
            <button
              onClick={handlePrev}
              disabled={!prevUrl}
              className={!prevUrl ? "disabled" : ""}
            >
              ⬅️ Anterior
            </button>
            <span>Página {currentPage}</span>
            <button
              onClick={handleNext}
              disabled={!nextUrl}
              className={!nextUrl ? "disabled" : ""}
            >
              Siguiente ➡️
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
