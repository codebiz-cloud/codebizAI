import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";
import Logo from "./Logo";

function Navbar() {
  const [user, setUser] = useState(null);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  return (
    <nav className="sticky top-0 z-50 bg-ink/80 backdrop-blur border-b border-line">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 md:px-6 py-4">
        <Logo />

        <div className="flex items-center gap-4 md:gap-7 text-sm md:text-[15px] text-muted font-medium">
          <Link to="/courses" className="hover:text-white transition">
            {user ? "My courses" : "Courses"}
          </Link>
          {user ? (
            <button type="button" onClick={() => signOut(auth)} className="hover:text-white transition">
              Logout
            </button>
          ) : (
            <Link to="/login" state={{ from: "/courses" }} className="hover:text-white transition">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
