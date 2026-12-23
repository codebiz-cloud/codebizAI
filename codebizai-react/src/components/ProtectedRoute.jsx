import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

// Waits for Firebase to restore the saved login before deciding.
// Without this, refreshing any protected page sent users back to /login.
function ProtectedRoute({ children }) {
  const { pathname } = useLocation();
  const [authState, setAuthState] = useState({
    checking: true,
    user: null,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthState({ checking: false, user });
    });

    return unsubscribe;
  }, []);

  if (authState.checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 text-gray-400">
        Loading...
      </div>
    );
  }

  if (!authState.user) {
    return <Navigate to="/login" replace state={{ from: pathname }} />;
  }

  return children;
}

export default ProtectedRoute;
