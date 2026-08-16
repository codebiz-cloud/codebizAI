import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      alert("Logout failed");
    }
  };

  return (
    <aside className="w-72 h-screen bg-gray-950 border-r border-gray-800 text-white flex flex-col">

      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-3xl font-extrabold">
          🚀 <span className="text-blue-500">CodeBizAI</span>
        </h1>
        <p className="text-gray-400 text-sm mt-2">
          Your AI Business Partner
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-5 space-y-2">

        <Link
          to="/dashboard"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-800 transition"
        >
          🏠 Dashboard
        </Link>

        <Link
          to="/ai-chat"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-800 transition"
        >
          🤖 AI Business Partner
        </Link>

        <Link
          to="/code-generator"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-800 transition"
        >
          💻 Code Generator
        </Link>

        <Link
          to="/blog-writer"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-800 transition"
        >
          ✍️ Content Generator
        </Link>

        <Link
          to="/image-generator"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-800 transition"
        >
          🎨 Image Generator
        </Link>

        <Link
          to="/translator"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-800 transition"
        >
          🌍 Translator
        </Link>

        <Link
          to="/pdf-summarizer"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-800 transition"
        >
          📄 PDF Summarizer
        </Link>

        <Link
          to="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-800 transition"
        >
          ⚙️ Settings
        </Link>

      </nav>

      {/* Bottom */}
      <div className="p-5 border-t border-gray-800">

        <button
          onClick={handleLogout}
          className="w-full bg-red-600 hover:bg-red-700 transition py-3 rounded-xl font-semibold"
        >
          Logout
        </button>

      </div>

    </aside>
  );
}

export default Sidebar;