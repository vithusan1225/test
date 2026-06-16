import React, { useState, useRef, useEffect } from "react";
import "./App.css";
import Nav from "./components/Nav";
import * as mm from "music-metadata-browser";

function App() {
  const [songs, setSongs] = useState([]);
  const [filteredSongs, setFilteredSongs] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [search, setSearch] = useState("");
  const [isShuffle, setIsShuffle] = useState(false);
  const [page, setPage] = useState("home");

  const [favorites, setFavorites] = useState(
    JSON.parse(localStorage.getItem("favorites")) || []
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  const audioRef = useRef(null);

  const currentSong = songs[currentIndex];

  /* LOAD SONGS */
  const handleFiles = async (e) => {
    const files = Array.from(e.target.files);

    const data = await Promise.all(
      files.map(async (file) => {
        const meta = await mm.parseBlob(file);
        const pic = meta.common.picture?.[0];

        let art = null;
        if (pic) {
          const blob = new Blob([pic.data], { type: pic.format });
          art = URL.createObjectURL(blob);
        }

        return {
          title: meta.common.title || file.name,
          artist: meta.common.artist || "Unknown",
          url: URL.createObjectURL(file),
          art,
        };
      })
    );

    setSongs(data);
    setFilteredSongs(data);
  };

  /* PLAY SONG */
  const playSong = (index) => {
    setCurrentIndex(index);

    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }, 0);
  };

  /* PLAY / PAUSE */
  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  /* NEXT */
  const nextSong = () => {
    if (!songs.length) return;

    if (isShuffle) {
      const r = Math.floor(Math.random() * songs.length);
      playSong(r);
    } else {
      playSong((currentIndex + 1) % songs.length);
    }
  };

  /* PREV */
  const prevSong = () => {
    if (!songs.length) return;
    playSong(currentIndex === 0 ? songs.length - 1 : currentIndex - 1);
  };

  /* TIME UPDATE */
  const handleTimeUpdate = () => {
    setProgress(audioRef.current.currentTime);
    setDuration(audioRef.current.duration);
  };

  /* SEEK */
  const handleSeek = (e) => {
    const time = Number(e.target.value);
    audioRef.current.currentTime = time;
    setProgress(time);
  };

  /* VOLUME */
  const handleVolume = (e) => {
    const v = e.target.value;
    setVolume(v);
    audioRef.current.volume = v;
  };

  /* AUTO NEXT */
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.onended = nextSong;

    return () => {
      audio.onended = null;
    };
  });

  /* SEARCH */
  useEffect(() => {
    setFilteredSongs(
      songs.filter((s) =>
        s.title.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, songs]);

  /* FAVORITES */
  const toggleFavorite = (song) => {
    let updated;

    if (favorites.find((f) => f.url === song.url)) {
      updated = favorites.filter((f) => f.url !== song.url);
    } else {
      updated = [...favorites, song];
    }

    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  return (
    <div className="app">

      {/* NAVBAR */}
      <Nav page={page} setPage={setPage} />

      <h1>🎵 Music Player</h1>

      <input type="file" multiple accept="audio/*" onChange={handleFiles} />

      <input
        className="search"
        placeholder="Search songs..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* SONG LIST */}
      <div className="song-list">
        {filteredSongs.map((song, i) => (
          <div
            key={i}
            className={`song ${currentIndex === i ? "active" : ""}`}
            onClick={() => playSong(i)}
          >
            {song.art && <img src={song.art} alt="art" />}

            <div className="song-info">
              <strong>{song.title}</strong>
              <p>{song.artist}</p>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(song);
              }}
            >
              {favorites.find((f) => f.url === song.url)
                ? "❤️"
                : "🤍"}
            </button>
          </div>
        ))}
      </div>

      {/* BOTTOM PLAYER */}
      {currentSong && (
        <div className="bottom-player">

          {currentSong.art && (
            <img src={currentSong.art} alt="art" />
          )}

          <div className="player-info">
            <strong>{currentSong.title}</strong>
            <span>{currentSong.artist}</span>

            <div className="progress-row">
              <span>{formatTime(progress)}</span>

              <input
                type="range"
                min="0"
                max={duration || 0}
                value={progress}
                onChange={handleSeek}
                className="progress"
              />

              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="player-controls">
            <button onClick={prevSong}>⏮</button>

            <button onClick={togglePlay}>
              {isPlaying ? "⏸" : "▶"}
            </button>

            <button onClick={nextSong}>⏭</button>

            <button onClick={() => setIsShuffle(!isShuffle)}>
              {isShuffle ? "🔀" : "➡️"}
            </button>
          </div>

          <div className="volume">
            🔊
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolume}
            />
          </div>

          <audio
            ref={audioRef}
            src={currentSong.url}
            onTimeUpdate={handleTimeUpdate}
          />
        </div>
      )}
    </div>
  );
}

/* FORMAT TIME */
function formatTime(sec) {
  if (!sec) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export default App;