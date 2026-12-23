import { Navigate, Routes, Route } from "react-router-dom";

import Signup from "./pages/Signup";
import Login from "./pages/Login";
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
      <Route path="/" element={<Courses />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/refund-policy" element={<RefundPolicy />} />
      <Route path="/contact" element={<Contact />} />

      <Route
        path="/courses/:part"
        element={
          <ProtectedRoute>
            <CourseReader />
          </ProtectedRoute>
        }
      />

      {/* The AI tools and paid plans are switched off (no Gemini key), so
          their old links lead to the courses. The page files are kept:
          Home, Pricing, SnapSell and Dashboard can be routed again later. */}
      {["/pricing", "/snap-sell", "/dashboard"].map((path) => (
        <Route key={path} path={path} element={<Navigate to="/courses" replace />} />
      ))}
    </Routes>
  );
}

export default App;
