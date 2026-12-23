import { NavLink, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import Logo from "./Logo";

const NAV_ITEMS = [
  { to: "/snap-sell", label: "📸 Create post", short: "Create" },
  { to: "/dashboard", label: "🤝 Hustle coach", short: "Coach" },
  { to: "/courses", label: "📚 Courses", short: "Courses" },
  { to: "/pricing", label: "💎 Upgrade", short: "💎" },
];

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch {
      alert("Logout failed. Please try again.");
    }
  };

  const desktopLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition ${
      isActive ? "brand-gradient text-white" : "text-muted hover:text-white hover:bg-white/5"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-xl text-sm font-semibold transition ${
      isActive ? "brand-gradient text-white" : "text-muted"
    }`;

  return (
    <>
      {/* Mobile top bar */}
      <header className="md:hidden bg-ink border-b border-line px-4 py-3 flex items-center justify-between gap-2">
        <Logo to="/snap-sell" size={28} />

        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={mobileLinkClass}>
              {item.short}
            </NavLink>
          ))}
          <button onClick={handleLogout} className="px-2 py-2 text-sm text-muted">
            Logout
          </button>
        </nav>
      </header>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-72 h-screen bg-ink border-r border-line flex-col shrink-0">
        <div className="p-6 border-b border-line">
          <Logo to="/snap-sell" />
          <p className="text-muted text-sm mt-3">Snap it. Post it. Sell it.</p>
        </div>

        <nav className="flex-1 p-5 space-y-2">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={desktopLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-5 border-t border-line">
          <button onClick={handleLogout} className="btn-ghost w-full">
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
