import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-gray-950/90 backdrop-blur border-b border-gray-800">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-5">

        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-extrabold text-white tracking-wide"
        >
          🚀 <span className="text-blue-500">CodeBizAI</span>
        </Link>

        {/* Mobile menu */}
        <div className="flex md:hidden items-center gap-4 text-gray-300 text-sm font-medium">
          <Link to="/pricing" className="hover:text-blue-400">
            Pricing
          </Link>
          <Link to="/login" className="hover:text-blue-400">
            Login
          </Link>
        </div>

        {/* Menu */}
        <div className="hidden md:flex items-center gap-8 text-gray-300 font-medium">

          <Link
            to="/"
            className="hover:text-blue-400 transition"
          >
            Home
          </Link>

          <a
            href="#features"
            className="hover:text-blue-400 transition"
          >
            Features
          </a>

          <Link
            to="/pricing"
            className="hover:text-blue-400 transition"
          >
            Pricing
          </Link>

          <Link
            to="/login"
            className="hover:text-blue-400 transition"
          >
            Login
          </Link>

          <Link
            to="/signup"
            className="bg-blue-600 hover:bg-blue-700 transition px-5 py-2 rounded-lg text-white"
          >
            Get Started
          </Link>

        </div>
      </div>
    </nav>
  );
}

export default Navbar;