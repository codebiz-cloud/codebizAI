import { Link } from "react-router-dom";
import Logo from "./Logo";

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-ink/80 backdrop-blur border-b border-line">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 md:px-6 py-4">
        <Logo />

        <div className="flex items-center gap-4 md:gap-7 text-sm md:text-[15px] text-muted font-medium">
          <a href="/#how" className="hidden md:inline hover:text-white transition">
            How it works
          </a>
          <Link to="/courses" className="hover:text-white transition">
            Courses
          </Link>
          <Link to="/pricing" className="hover:text-white transition">
            Pricing
          </Link>
          <Link to="/login" className="hover:text-white transition">
            Login
          </Link>
          <Link
            to="/signup"
            className="hidden sm:inline brand-gradient text-white px-4 py-2 rounded-xl font-semibold hover:brightness-110 transition"
          >
            Start free
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
