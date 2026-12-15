import { Link } from "react-router-dom";

/** CodeBizAI mark: gradient tile with a lightning bolt and a lime spark. */
export function LogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="cbz-logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#F43F8E" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#cbz-logo-g)" />
      <path d="M36 9 L17 36 H30 L26 55 L47 26 H33 Z" fill="#fff" />
      <circle cx="50" cy="14" r="5" fill="#C6FF3D" />
    </svg>
  );
}

function Logo({ to = "/", size = 34, className = "" }) {
  return (
    <Link to={to} className={`flex items-center gap-2.5 ${className}`} aria-label="CodeBizAI home">
      <LogoMark size={size} />
      <span className="font-display text-xl font-bold tracking-tight text-white">
        codebiz<span className="text-neon">AI</span>
      </span>
    </Link>
  );
}

export default Logo;
