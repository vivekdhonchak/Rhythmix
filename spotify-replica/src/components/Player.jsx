import {
  SkipBack,
  Play,
  SkipForward,
  Volume2,
} from "lucide-react";

function Player() {
  return (
    <div className="player">

      <div className="current-song">
        <div className="small-cover"></div>

        <div>
          <h4>Blinding Lights</h4>
          <p>The Weeknd</p>
        </div>
      </div>

      <div className="player-controls">

        <div className="control-buttons">

          <SkipBack size={20} />

          <button className="play-button">
            <Play size={20} fill="black" />
          </button>

          <SkipForward size={20} />

        </div>

        <div className="progress-container">
          <span>0:00</span>

          <div className="progress-bar">
            <div className="progress"></div>
          </div>

          <span>3:20</span>
        </div>

      </div>

      <div className="volume">

        <Volume2 size={20} />

        <input
          type="range"
          min="0"
          max="100"
          defaultValue="70"
        />

      </div>

    </div>
  );
}

export default Player;