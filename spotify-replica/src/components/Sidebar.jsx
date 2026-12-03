import {
  Home,
  Search,
  Library,
  Plus,
  Heart,
} from "lucide-react";

function Sidebar() {
  return (
    <div className="sidebar">

      <h1 className="logo">Spotify</h1>

      <div className="menu">
        <div className="menu-item active">
          <Home size={22} />
          <span>Home</span>
        </div>

        <div className="menu-item">
          <Search size={22} />
          <span>Search</span>
        </div>

        <div className="menu-item">
          <Library size={22} />
          <span>Your Library</span>
        </div>
      </div>

      <div className="playlist-section">

        <div className="playlist-item">
          <Plus size={20} />
          <span>Create Playlist</span>
        </div>

        <div className="playlist-item">
          <Heart size={20} />
          <span>Liked Songs</span>
        </div>

      </div>

    </div>
  );
}

export default Sidebar;