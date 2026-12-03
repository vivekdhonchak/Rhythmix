import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  const [songs, setSongs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  const [activePage, setActivePage] = useState("home");

  // NOW PLAYING
  const [showNowPlaying, setShowNowPlaying] = useState(false);

  // YOUTUBE
  const [youtubeSearch, setYoutubeSearch] = useState("");
  const [youtubeVideos, setYoutubeVideos] = useState([]);
  const [youtubeLoading, setYoutubeLoading] = useState(false);
  const [selectedYoutubeVideo, setSelectedYoutubeVideo] =
    useState(null);

  const [favorites, setFavorites] = useState(() => {
    const savedFavorites = localStorage.getItem("favorites");

    return savedFavorites
      ? JSON.parse(savedFavorites)
      : [];
  });

  const [recentlyPlayed, setRecentlyPlayed] = useState(() => {
    const savedRecent =
      localStorage.getItem("recentlyPlayed");

    return savedRecent
      ? JSON.parse(savedRecent)
      : [];
  });

  const audioRef = useRef(null);
  const searchInputRef = useRef(null);

  // GET SONGS FROM MONGODB
  useEffect(() => {
    fetch("http://localhost:5000/api/songs")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch songs");
        }

        return response.json();
      })
      .then((data) => {
        console.log("Songs from MongoDB:", data);

        setSongs(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error(
          "Error fetching songs:",
          error
        );

        setLoading(false);
      });
  }, []);

  // SAVE FAVORITES
  useEffect(() => {
    localStorage.setItem(
      "favorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  // SAVE RECENTLY PLAYED
  useEffect(() => {
    localStorage.setItem(
      "recentlyPlayed",
      JSON.stringify(recentlyPlayed)
    );
  }, [recentlyPlayed]);

  // NAVIGATION
  const handleNavigation = (page) => {
    setActivePage(page);

    setSearch("");

    setShowNowPlaying(false);

    if (page !== "youtube") {
      setSelectedYoutubeVideo(null);
    }

    if (page === "search") {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  };

  // SEARCH LOCAL SONGS
  const searchedSongs = songs.filter((song) =>
    `${song.title} ${song.artist} ${song.album}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // SONGS TO DISPLAY
  let displayedSongs = searchedSongs;

  if (activePage === "favorites") {
    displayedSongs = favorites.filter((favorite) =>
      searchedSongs.some(
        (song) => song._id === favorite._id
      )
    );
  }

  if (activePage === "recent") {
    displayedSongs = recentlyPlayed.filter((recent) =>
      searchedSongs.some(
        (song) => song._id === recent._id
      )
    );
  }

  // PLAY LOCAL SONG
  const playSong = (song) => {
    if (!song.audioUrl) {
      alert(
        "Audio file is not available for this song."
      );

      return;
    }

    console.log("Playing song:", song.title);
    console.log(
      "MongoDB audioUrl:",
      song.audioUrl
    );

    setShowNowPlaying(true);

    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(true);

    setRecentlyPlayed((previousSongs) => {
      const withoutCurrentSong =
        previousSongs.filter(
          (item) => item._id !== song._id
        );

      return [
        song,
        ...withoutCurrentSong,
      ].slice(0, 10);
    });
  };

  // PAUSE
  const pauseSong = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }

    setIsPlaying(false);
  };

  // PLAY / PAUSE
  const togglePlay = () => {
    if (!currentSong) {
      if (songs.length > 0) {
        playSong(songs[0]);
      }

      return;
    }

    if (!currentSong.audioUrl) {
      alert(
        "Audio file is not available for this song."
      );

      return;
    }

    if (isPlaying) {
      pauseSong();
    } else {
      setIsPlaying(true);
    }
  };

  // AUDIO URL
  const getAudioUrl = (audioUrl) => {
    if (!audioUrl) {
      return "";
    }

    if (
      audioUrl.startsWith("http://") ||
      audioUrl.startsWith("https://")
    ) {
      return audioUrl;
    }

    return `http://localhost:5173${audioUrl}`;
  };

  // CURRENT SONG CHANGE
  useEffect(() => {
    if (!currentSong || !audioRef.current) {
      return;
    }

    if (!currentSong.audioUrl) {
      setIsPlaying(false);
      return;
    }

    const audio = audioRef.current;

    const audioUrl = getAudioUrl(
      currentSong.audioUrl
    );

    console.log("Audio URL:", audioUrl);

    audio.src = audioUrl;
    audio.volume = volume;
    audio.currentTime = 0;

    audio
      .play()
      .then(() => {
        console.log(
          "Audio started successfully"
        );

        setIsPlaying(true);
      })
      .catch((error) => {
        console.error(
          "Audio playback error:",
          error
        );

        setIsPlaying(false);
      });
  }, [currentSong]);

  // PLAY / PAUSE STATE
  useEffect(() => {
    if (!audioRef.current || !currentSong) {
      return;
    }

    const audio = audioRef.current;

    if (isPlaying) {
      audio
        .play()
        .then(() => {
          console.log("Playing...");
        })
        .catch((error) => {
          console.error(
            "Play error:",
            error
          );

          setIsPlaying(false);
        });
    } else {
      audio.pause();
    }
  }, [isPlaying]);

  // TIME UPDATE
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(
        audioRef.current.currentTime
      );
    }
  };

  // METADATA
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      console.log(
        "Audio duration:",
        audioRef.current.duration
      );

      setDuration(
        audioRef.current.duration
      );
    }
  };

  // NEXT SONG
  const nextSong = () => {
    if (
      !currentSong ||
      songs.length === 0
    ) {
      return;
    }

    const currentIndex =
      songs.findIndex(
        (song) =>
          song._id === currentSong._id
      );

    const nextIndex =
      (currentIndex + 1) %
      songs.length;

    setCurrentTime(0);

    setCurrentSong(
      songs[nextIndex]
    );

    setIsPlaying(true);
  };

  // PREVIOUS SONG
  const previousSong = () => {
    if (
      !currentSong ||
      songs.length === 0
    ) {
      return;
    }

    const currentIndex =
      songs.findIndex(
        (song) =>
          song._id === currentSong._id
      );

    const previousIndex =
      (currentIndex - 1 + songs.length) %
      songs.length;

    setCurrentTime(0);

    setCurrentSong(
      songs[previousIndex]
    );

    setIsPlaying(true);
  };

  // SONG ENDED
  const handleSongEnded = () => {
    nextSong();
  };

  // AUDIO ERROR
  const handleAudioError = (event) => {
    console.error(
      "Audio error:",
      event.currentTarget.error
    );

    if (currentSong) {
      console.error(
        "Song:",
        currentSong.title
      );

      console.error(
        "audioUrl:",
        currentSong.audioUrl
      );

      console.error(
        "Full URL:",
        getAudioUrl(
          currentSong.audioUrl
        )
      );
    }

    setIsPlaying(false);
  };

  // PROGRESS
  const handleProgressChange = (
    event
  ) => {
    const newTime = Number(
      event.target.value
    );

    if (audioRef.current) {
      audioRef.current.currentTime =
        newTime;
    }

    setCurrentTime(newTime);
  };

  // VOLUME
  const handleVolumeChange = (
    event
  ) => {
    const newVolume = Number(
      event.target.value
    );

    setVolume(newVolume);

    if (audioRef.current) {
      audioRef.current.volume =
        newVolume;
    }
  };

  // FAVORITES
  const toggleFavorite = (song) => {
    setFavorites(
      (previousFavorites) => {
        const alreadyFavorite =
          previousFavorites.some(
            (favorite) =>
              favorite._id === song._id
          );

        if (alreadyFavorite) {
          return previousFavorites.filter(
            (favorite) =>
              favorite._id !== song._id
          );
        }

        return [
          ...previousFavorites,
          song,
        ];
      }
    );
  };

  const isFavorite = (song) => {
    return favorites.some(
      (favorite) =>
        favorite._id === song._id
    );
  };

  // FORMAT TIME
  const formatTime = (time) => {
    if (!time || isNaN(time)) {
      return "0:00";
    }

    const minutes = Math.floor(
      time / 60
    );

    const seconds = Math.floor(
      time % 60
    )
      .toString()
      .padStart(2, "0");

    return `${minutes}:${seconds}`;
  };

  // PAGE TITLE
  const getPageTitle = () => {
    switch (activePage) {
      case "favorites":
        return "Liked Songs";

      case "recent":
        return "Recently Played";

      case "library":
        return "Your Library";

      case "my-songs":
        return "My Songs";

      case "search":
        return "Search";

      default:
        return "Popular Songs";
    }
  };

  // =========================================
  // YOUTUBE SEARCH
  // =========================================

  const searchYouTube = async () => {
    const query =
      youtubeSearch.trim();

    if (!query) {
      return;
    }

    setYoutubeLoading(true);

    setSelectedYoutubeVideo(null);

    try {
      const response =
        await fetch(
          `http://localhost:5000/api/youtube/search?q=${encodeURIComponent(
            query
          )}`
        );

      if (!response.ok) {
        throw new Error(
          "YouTube search failed"
        );
      }

      const data =
        await response.json();

      console.log(
        "YouTube results:",
        data
      );

      setYoutubeVideos(data);

    } catch (error) {
      console.error(
        "YouTube search error:",
        error
      );

      alert(
        "Unable to search YouTube. Please check your backend."
      );
    } finally {
      setYoutubeLoading(false);
    }
  };

  // =========================================
  // UI
  // =========================================

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand-logo">

          <div className="brand-icon">
            ♪
          </div>

          <span className="brand-name">
            Rhythm<span>ix</span>
          </span>

        </div>

        <nav className="navigation">

          <p
            className={
              activePage === "home"
                ? "active-nav"
                : ""
            }
            onClick={() =>
              handleNavigation("home")
            }
          >
            🏠 Home
          </p>

          <p
            className={
              activePage === "search"
                ? "active-nav"
                : ""
            }
            onClick={() =>
              handleNavigation("search")
            }
          >
            🔍 Search
          </p>

          <p
            className={
              activePage === "library"
                ? "active-nav"
                : ""
            }
            onClick={() =>
              handleNavigation("library")
            }
          >
            📚 Your Library
          </p>

          {/* YOUTUBE */}

          <p
            className={
              activePage === "youtube"
                ? "active-nav youtube-nav"
                : "youtube-nav"
            }
            onClick={() =>
              handleNavigation("youtube")
            }
          >
            ▶️ VIDEOS
          </p>

        </nav>

        <div className="playlist">

          <h3>
            Your Playlists
          </h3>

          <p
            className={
              activePage === "my-songs"
                ? "active-nav"
                : ""
            }
            onClick={() =>
              handleNavigation(
                "my-songs"
              )
            }
          >
            🎵 My Songs
          </p>

          <p
            className={
              activePage === "favorites"
                ? "active-nav"
                : ""
            }
            onClick={() =>
              handleNavigation(
                "favorites"
              )
            }
          >
            ❤️ Favorites
          </p>

          <p
            className={
              activePage === "recent"
                ? "active-nav"
                : ""
            }
            onClick={() =>
              handleNavigation("recent")
            }
          >
            🕘 Recently Played
          </p>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* =================================
            YOUTUBE PAGE
            ================================= */}

        {activePage === "youtube" ? (

          <section className="youtube-page">

            <div className="youtube-page-header">

              <p className="youtube-label">
                RHYTHMIX VIDEO
              </p>

              <h1>Videos</h1>
                
            

              <p>
                Search and watch music videos
                inside Rhythmix.
              </p>

            </div>

            {/* SEARCH */}

            <div className="youtube-search-box">

              <input
                type="text"
                placeholder="🔍 Search songs, artists, videos..."
                value={youtubeSearch}
                onChange={(event) =>
                  setYoutubeSearch(
                    event.target.value
                  )
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter"
                  ) {
                    searchYouTube();
                  }
                }}
              />

              <button
                onClick={searchYouTube}
                disabled={youtubeLoading}
              >
                {youtubeLoading
                  ? "Searching..."
                  : "Search"}
              </button>

            </div>

            {/* SELECTED VIDEO */}

            {selectedYoutubeVideo && (

              <div className="youtube-player-section">

                <button
                  className="youtube-back-button"
                  onClick={() =>
                    setSelectedYoutubeVideo(
                      null
                    )
                  }
                >
                  ← Back to results
                </button>

                <div className="youtube-player-wrapper">

                  <iframe
                    src={`https://www.youtube.com/embed/${selectedYoutubeVideo.videoId}`}
                    title={
                      selectedYoutubeVideo.title
                    }
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />

                </div>

                <div className="youtube-current-info">

                  <h2>
                    {
                      selectedYoutubeVideo.title
                    }
                  </h2>

                  <p>
                    {
                      selectedYoutubeVideo.channelTitle
                    }
                  </p>

                </div>

              </div>

            )}

            {/* RESULTS */}

            {!selectedYoutubeVideo && (

              <>

                {youtubeLoading ? (

                  <p className="youtube-message">
                    Searching YouTube...
                  </p>

                ) : youtubeVideos.length === 0 ? (

                  <div className="youtube-empty">

                    <div className="youtube-empty-icon">
                      ▶
                    </div>

                    <h2>
                      Search for music
                    </h2>

                    <p>
                      Find music videos,
                      performances and more.
                    </p>

                  </div>

                ) : (

                  <section className="youtube-results">

                    <div className="youtube-results-header">

                      <h2>
                        Search Results
                      </h2>

                      <p>
                        {youtubeVideos.length} videos
                      </p>

                    </div>

                    <div className="youtube-grid">

                      {youtubeVideos.map(
                        (video) => (

                          <div
                            className="youtube-card"
                            key={
                              video.videoId
                            }
                            onClick={() =>
                              setSelectedYoutubeVideo(
                                video
                              )
                            }
                          >

                            <div className="youtube-thumbnail-wrapper">

                              <img
                                src={
                                  video.thumbnail
                                }
                                alt={
                                  video.title
                                }
                                className="youtube-thumbnail"
                              />

                              <div className="youtube-play-overlay">
                                ▶
                              </div>

                            </div>

                            <div className="youtube-card-info">

                              <h3
                                title={
                                  video.title
                                }
                              >
                                {video.title}
                              </h3>

                              <p>
                                {
                                  video.channelTitle
                                }
                              </p>

                            </div>

                          </div>

                        )
                      )}

                    </div>

                  </section>

                )}

              </>

            )}

          </section>

        ) : showNowPlaying &&
          currentSong ? (

          /* =================================
             NOW PLAYING
             ================================= */

          <section className="now-playing-page">

            <button
              className="back-button"
              onClick={() =>
                setShowNowPlaying(false)
              }
            >
              ← Back
            </button>

            <div className="now-playing-header">

              <p>
                NOW PLAYING
              </p>

            </div>

            <div className="now-playing-content">

              <img
                src={currentSong.image}
                alt={
                  currentSong.title
                }
                className="now-playing-image"
              />

              <div className="now-playing-info">

                <h1>
                  {currentSong.title}
                </h1>

                <h3>
                  {currentSong.artist}
                </h3>

                <p>
                  {currentSong.album}
                </p>

              </div>

              <div className="now-playing-progress">

                <span>
                  {formatTime(
                    currentTime
                  )}
                </span>

                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  value={currentTime}
                  onChange={
                    handleProgressChange
                  }
                  className="now-playing-progress-bar"
                />

                <span>
                  {formatTime(
                    duration
                  )}
                </span>

              </div>

              <div className="now-playing-controls">

                <button
                  onClick={previousSong}
                >
                  ⏮
                </button>

                <button
                  className="now-playing-main-button"
                  onClick={togglePlay}
                >
                  {isPlaying
                    ? "⏸"
                    : "▶"}
                </button>

                <button
                  onClick={nextSong}
                >
                  ⏭
                </button>

              </div>

              <button
                className="now-playing-favorite"
                onClick={() =>
                  toggleFavorite(
                    currentSong
                  )
                }
              >
                {isFavorite(
                  currentSong
                )
                  ? "❤️ Liked"
                  : "♡ Add to Favorites"}
              </button>

            </div>

            <div className="next-songs-section">

              <div className="next-songs-title">

                <h2>
                  Next Songs
                </h2>

                <p>
                  More music from your library
                </p>

              </div>

              <div className="next-songs-list">

                {songs
                  .filter(
                    (song) =>
                      song._id !==
                      currentSong._id
                  )
                  .map((song) => (

                    <div
                      className="next-song-card"
                      key={song._id}
                      onClick={() =>
                        playSong(song)
                      }
                    >

                      <img
                        src={song.image}
                        alt={
                          song.title
                        }
                        className="next-song-image"
                      />

                      <div className="next-song-info">

                        <h3>
                          {song.title}
                        </h3>

                        <p>
                          {song.artist}
                        </p>

                        <span>
                          {song.album}
                        </span>

                      </div>

                      <span className="next-song-duration">
                        {song.duration}
                      </span>

                      <button
                        className="next-song-play"
                        onClick={(
                          event
                        ) => {
                          event.stopPropagation();

                          playSong(song);
                        }}
                      >
                        ▶
                      </button>

                    </div>

                  ))}

              </div>

            </div>

          </section>

        ) : (

          /* =================================
             NORMAL RHYTHMIX
             ================================= */

          <>

            <p className="rhythmix-tagline">
              Feel the Music, Live the Rhythm.
            </p>

            <header className="header">

              <h2>
                Good Afternoon
              </h2>

              <p>
                Listen to your favorite songs
              </p>

            </header>

            <section className="songs-section">

              <div className="section-header">

                <h2>
                  {getPageTitle()}
                </h2>

                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="🔍 Search songs..."
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                  className="search-bar"
                />

              </div>

              {loading ? (

                <p className="loading">
                  Loading songs...
                </p>

              ) : displayedSongs.length === 0 ? (

                <p className="loading">

                  {activePage ===
                  "favorites"
                    ? "No favorite songs yet. ❤️"
                    : activePage ===
                      "recent"
                    ? "No recently played songs yet."
                    : search
                    ? `No songs found for "${search}"`
                    : "No songs found."}

                </p>

              ) : (

                <div className="song-grid">

                  {displayedSongs.map(
                    (song) => (

                      <div
                        className="song-card"
                        key={song._id}
                      >

                        <img
                          src={song.image}
                          alt={
                            song.title
                          }
                          className="song-image"
                        />

                        <h3>
                          {song.title}
                        </h3>

                        <p className="artist">
                          {song.artist}
                        </p>

                        <p className="album">
                          {song.album}
                        </p>

                        <div className="song-bottom">

                          <span className="duration">
                            {song.duration}
                          </span>

                          <div className="song-actions">

                            <button
                              className="favorite-button"
                              onClick={() =>
                                toggleFavorite(
                                  song
                                )
                              }
                            >
                              {isFavorite(
                                song
                              )
                                ? "❤️"
                                : "♡"}
                            </button>

                            <button
                              className="play-button"
                              onClick={() => {

                                if (
                                  currentSong &&
                                  currentSong._id ===
                                    song._id &&
                                  isPlaying
                                ) {
                                  pauseSong();
                                } else {
                                  playSong(
                                    song
                                  );
                                }

                              }}
                            >

                              {currentSong &&
                              currentSong._id ===
                                song._id &&
                              isPlaying
                                ? "⏸"
                                : "▶"}

                            </button>

                          </div>

                        </div>

                      </div>

                    )
                  )}

                </div>

              )}

            </section>

          </>

        )}

      </main>

      {/* AUDIO */}

      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={
          handleTimeUpdate
        }
        onLoadedMetadata={
          handleLoadedMetadata
        }
        onEnded={
          handleSongEnded
        }
        onError={
          handleAudioError
        }
      />

      {/* BOTTOM PLAYER */}

      <div className="player">

        <div
          className="current-song"
          onClick={() => {

            if (currentSong) {
              setShowNowPlaying(true);
            }

          }}
        >

          {currentSong ? (

            <>

              <img
                src={
                  currentSong.image
                }
                alt={
                  currentSong.title
                }
              />

              <div>

                <strong>
                  {currentSong.title}
                </strong>

                <p>
                  {currentSong.artist}
                </p>

              </div>

            </>

          ) : (

            <div>

              <strong>
                No song selected
              </strong>

              <p>
                Select a song to start playing
              </p>

            </div>

          )}

        </div>

        <div className="player-center">

          <div className="player-controls">

            <button
              onClick={
                previousSong
              }
            >
              ⏮
            </button>

            <button
              className="main-play-button"
              onClick={
                togglePlay
              }
            >
              {isPlaying
                ? "⏸"
                : "▶"}
            </button>

            <button
              onClick={
                nextSong
              }
            >
              ⏭
            </button>

          </div>

          <div className="progress-container">

            <span>
              {formatTime(
                currentTime
              )}
            </span>

            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={
                handleProgressChange
              }
              className="progress-bar"
            />

            <span>
              {formatTime(
                duration
              )}
            </span>

          </div>

        </div>

        <div className="volume">

          <span>
            🔊
          </span>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={
              handleVolumeChange
            }
          />

        </div>

      </div>

    </div>
  );
}

export default App;