import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

import AIChat from "./pages/AIChat";
import CodeGenerator from "./pages/CodeGenerator";
import BlogWriter from "./pages/BlogWriter";
import EmailWriter from "./pages/EmailWriter";
import Translator from "./pages/Translator";
import PdfSummarizer from "./pages/PdfSummarizer";
import ImageGenerator from "./pages/ImageGenerator";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/ai-chat"
        element={
          <ProtectedRoute>
            <AIChat />
          </ProtectedRoute>
        }
      />

      <Route
        path="/code-generator"
        element={
          <ProtectedRoute>
            <CodeGenerator />
          </ProtectedRoute>
        }
      />

      <Route
        path="/blog-writer"
        element={
          <ProtectedRoute>
            <BlogWriter />
          </ProtectedRoute>
        }
      />

      <Route
        path="/email-writer"
        element={
          <ProtectedRoute>
            <EmailWriter />
          </ProtectedRoute>
        }
      />

      <Route
        path="/translator"
        element={
          <ProtectedRoute>
            <Translator />
          </ProtectedRoute>
        }
      />

      <Route
        path="/pdf-summarizer"
        element={
          <ProtectedRoute>
            <PdfSummarizer />
          </ProtectedRoute>
        }
      />

      <Route
        path="/image-generator"
        element={
          <ProtectedRoute>
            <ImageGenerator />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;