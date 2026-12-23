import { Link } from "react-router-dom";
import Logo from "./Logo";

const LINKS = [
  { to: "/courses", label: "Courses" },
  { to: "/pricing", label: "Pricing" },
  { to: "/contact", label: "Contact" },
  { to: "/terms", label: "Terms" },
  { to: "/privacy", label: "Privacy" },
  { to: "/refund-policy", label: "Refund Policy" },
];

function Footer() {
  return (
    <footer className="bg-ink border-t border-line text-muted px-6 py-10">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-sm">
        <div className="flex flex-col items-center md:items-start gap-2">
          <Logo size={28} />
          <p>© {new Date().getFullYear()} CodeBizAI · Made in India 🇮🇳</p>
        </div>

        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2">
          {LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="hover:text-white transition">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
