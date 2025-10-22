import React, { useEffect, useMemo, useState } from "react";
import {
  FaSearch, FaHeart, FaFistRaised, FaShieldAlt, FaMagic, FaTachometerAlt, FaBalanceScale,
} from "react-icons/fa";
import { GiWeightScale, GiStraightPipe } from "react-icons/gi";
import "./App.css";

const TYPE_COLORS = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD",
};

const STAT_ICONS = {
  hp: <FaHeart />,
  attack: <FaFistRaised />,
  defense: <FaShieldAlt />,
  "special-attack": <FaMagic />,
  "special-defense": <FaBalanceScale />,
  speed: <FaTachometerAlt />,
};

function TypeBadge({ type }) {
  const color = TYPE_COLORS[type] || "#888";
  return (
    <span className="type-badge" style={{ backgroundColor: color }}>
      {type}
    </span>
  );
}

function StatRow({ name, value }) {
  const label = name
    .replace("special-attack", "Sp. Atk")
    .replace("special-defense", "Sp. Def")
    .replace("hp", "HP")
    .replace("attack", "Attack")
    .replace("defense", "Defense")
    .replace("speed", "Speed");

  const icon = STAT_ICONS[name] ?? null;
  const pct = Math.min(100, (value / 180) * 100);

  return (
    <li className="stat-row">
      <span className="stat-name">
        <i className="stat-icon">{icon}</i> {label}
      </span>
      <span className="stat-value">{value}</span>
      <div className="stat-bar">
        <div className="stat-fill" style={{ width: `${pct}%` }} />
      </div>
    </li>
  );
}

function App() {
  const [pokemons, setPokemons] = useState([]);
  const [nextUrl, setNextUrl] = useState(null);
  const [prevUrl, setPrevUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null); // selección actual

  const API_BASE = "https://pokeapi.co/api/v2/pokemon?limit=20";

  // Cargar Pokémon (con detalles suficientes para stats)
  const fetchPokemons = async (url = API_BASE) => {
    try {
      setLoading(true);
      const res = await fetch(url);
      const data = await res.json();

      setNextUrl(data.next);
      setPrevUrl(data.previous);

      const details = await Promise.all(
        data.results.map(async (pokemon) => {
          const r = await fetch(pokemon.url);
          const d = await r.json();
          return {
            id: d.id,
            name: d.name,
            image:
              d.sprites?.other?.["official-artwork"]?.front_default ??
              d.sprites?.front_default,
            types: d.types?.map((t) => t.type.name) ?? [],
            abilities: d.abilities?.map((a) => a.ability.name) ?? [],
            stats: d.stats?.map((s) => ({ name: s.stat.name, base: s.base_stat })) ?? [],
            weight: d.weight,
            height: d.height,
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
      setCurrentPage((p) => p + 1);
      fetchPokemons(nextUrl);
      setSelected(null);
      setSearch("");
    }
  };

  const handlePrev = () => {
    if (prevUrl) {
      setCurrentPage((p) => p - 1);
      fetchPokemons(prevUrl);
      setSelected(null);
      setSearch("");
    }
  };

  // Filtrado sin mutar la lista original
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return pokemons;
    return pokemons.filter((p) => p.name.toLowerCase().includes(term));
  }, [pokemons, search]);

  // cerrar modal con ESC
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="App">
      <h1>Pokédex React ⚡</h1>

      {/* Buscador con ícono */}
      <div className="search-wrap">
        <FaSearch className="search-ico" />
        <input
          type="text"
          placeholder="Buscar Pokémon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search"
        />
      </div>

      {loading ? (
        <p className="loading">Cargando Pokémon...</p>
      ) : (
        <>
          <div className="pokemon-grid">
            {filtered.map((p) => (
              <button
                key={p.id}
                className="card"
                onClick={() => setSelected(p)}
                title="Ver estadísticas"
              >
                <img src={p.image} alt={p.name} />
                <h3>#{String(p.id).padStart(3, "0")} {p.name.toUpperCase()}</h3>

                {/* Chips por tipo */}
                <div className="type-row">
                  {p.types.length
                    ? p.types.map((t) => <TypeBadge key={t} type={t} />)
                    : <span className="type">–</span>}
                </div>
              </button>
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

      {/* Modal de estadísticas */}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <button className="close" onClick={() => setSelected(null)}>
              ✖
            </button>

            <div className="modal-header">
              <img src={selected.image} alt={selected.name} />
              <div>
                <h2>
                  #{String(selected.id).padStart(3, "0")} {selected.name.toUpperCase()}
                </h2>

                <div className="type-row">
                  {selected.types.map((t) => <TypeBadge key={t} type={t} />)}
                </div>

                <p className="meta">
                  <GiStraightPipe /> Altura: {selected.height ?? "–"} &nbsp;|&nbsp; <GiWeightScale /> Peso: {selected.weight ?? "–"}
                </p>

                {selected.abilities?.length > 0 && (
                  <p className="meta">Habilidades: {selected.abilities.join(", ")}</p>
                )}
              </div>
            </div>

            <div className="stats">
              <h3>Estadísticas base</h3>
              <ul className="stats-list">
                {selected.stats.map((s) => (
                  <StatRow key={s.name} name={s.name} value={s.base} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
