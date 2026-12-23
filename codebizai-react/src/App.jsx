import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import SnapSell from "./pages/SnapSell";
import Pricing from "./pages/Pricing";
import Courses from "./pages/Courses";
import CourseReader from "./pages/CourseReader";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import RefundPolicy from "./pages/RefundPolicy";
import Contact from "./pages/Contact";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/refund-policy" element={<RefundPolicy />} />
      <Route path="/contact" element={<Contact />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/courses/:part"
        element={
          <ProtectedRoute>
            <CourseReader />
          </ProtectedRoute>
        }
      />

      <Route
        path="/snap-sell"
        element={
          <ProtectedRoute>
            <SnapSell />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
