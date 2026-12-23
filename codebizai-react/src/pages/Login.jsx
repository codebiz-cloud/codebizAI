import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import AuthLayout from "../components/AuthLayout";
import { friendlyAuthError } from "../authErrors";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation(); // where to go back to, e.g. /courses

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate(state?.from || "/snap-sell");
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setError("");
    setNotice("");

    if (!email.trim()) {
      setError("Type your email above first, then press Forgot password.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice("If this email has an account, a reset link is on its way. Check your spam folder too.");
    } catch (err) {
      setError(friendlyAuthError(err));
    }
  };

  return (
    <AuthLayout
      title="Welcome back 👋"
      subtitle="Log in and make your next post."
      footer={
        <>
          New here? <Link to="/signup" state={state} className="text-neon font-semibold">Create a free account</Link>
        </>
      }
    >
      <form onSubmit={handleLogin} className="space-y-4">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          className="field"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          className="field"
        />

        {error && <p className="rounded-xl bg-pink/10 text-pink px-4 py-3 text-sm">{error}</p>}

        {notice && <p role="status" className="rounded-xl bg-neon/10 text-neon px-4 py-3 text-sm">{notice}</p>}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Logging in..." : "Login"}
        </button>
        <button type="button" onClick={handleReset} className="w-full py-2 text-sm text-muted underline">
          Forgot password?
        </button>
      </form>
    </AuthLayout>
  );
}

export default Login;
