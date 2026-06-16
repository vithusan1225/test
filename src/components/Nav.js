import React from "react";
import "./Nav.css";

function Nav({ page, setPage }) {
  return (
    <nav className="navbar">
      <div className="logo">🎵 My Music</div>

      <div className="nav-links">
        <button
          className={page === "home" ? "active" : ""}
          onClick={() => setPage("home")}
        >
          Home
        </button>

        <button
          className={page === "library" ? "active" : ""}
          onClick={() => setPage("library")}
        >
          Library
        </button>

        <button
          className={page === "favorites" ? "active" : ""}
          onClick={() => setPage("favorites")}
        >
          Favorites
        </button>
      </div>
    </nav>
  );
}

export default Nav;