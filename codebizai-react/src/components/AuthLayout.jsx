import { Link } from "react-router-dom";
import Logo from "./Logo";

function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[620px] rounded-full bg-violet/25 blur-[120px]" />

      <div className="relative w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Logo size={40} />
        </div>

        <div className="panel p-7 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
          {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
          <div className="mt-7">{children}</div>
        </div>

        <p className="mt-6 text-center text-muted">{footer}</p>
        <p className="mt-3 text-center text-xs text-muted">
          By continuing you agree to our <Link to="/terms" className="underline">Terms</Link> and{" "}
          <Link to="/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}

export default AuthLayout;
