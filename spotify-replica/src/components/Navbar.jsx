import { ChevronLeft, ChevronRight, User } from "lucide-react";

function Navbar() {
  return (
    <div className="navbar">

      <div className="navigation-buttons">
        <button>
          <ChevronLeft size={22} />
        </button>

        <button>
          <ChevronRight size={22} />
        </button>
      </div>

      <div className="profile">
        <User size={18} />
        <span>Vivek</span>
      </div>

    </div>
  );
}

export default Navbar;