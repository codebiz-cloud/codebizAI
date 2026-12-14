import { NavLink, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

const NAV_ITEMS = [
  { to: "/dashboard", label: "🤝 AI Business Partner", short: "Chat" },
  { to: "/snap-sell", label: "📸 Snap & Sell", short: "Snap & Sell" },
  { to: "/pricing", label: "💎 Upgrade plan", short: "💎" },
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
    `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
      isActive ? "bg-blue-600 text-white" : "hover:bg-gray-800"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-semibold transition ${
      isActive ? "bg-blue-600 text-white" : "text-gray-300"
    }`;

  return (
    <>
      {/* Mobile top bar */}
      <header className="md:hidden bg-gray-950 text-white border-b border-gray-800 px-4 py-3 flex items-center justify-between gap-2">
        <span className="font-extrabold text-lg">
          🚀 <span className="text-blue-500">CodeBizAI</span>
        </span>

        <nav className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={mobileLinkClass}>
              {item.short}
            </NavLink>
          ))}

          <button
            onClick={handleLogout}
            className="px-3 py-2 rounded-lg text-sm text-red-400"
          >
            Logout
          </button>
        </nav>
      </header>

      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-72 h-screen bg-gray-950 border-r border-gray-800 text-white flex-col shrink-0">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-3xl font-extrabold">
            🚀 <span className="text-blue-500">CodeBizAI</span>
          </h1>
          <p className="text-gray-400 text-sm mt-2">Your AI Business Partner</p>
        </div>

        <nav className="flex-1 p-5 space-y-2">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={desktopLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-5 border-t border-gray-800">
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700 transition py-3 rounded-xl font-semibold"
          >
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
