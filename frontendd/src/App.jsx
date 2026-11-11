import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "./index.css";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ui/ScrollToTop";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import Dashboard from "./pages/Dashboard";
import About from "./pages/About";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import { useAuth } from "./context/AuthContext";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-purple-500 border-t-transparent animate-spin" />
          <p className="text-xs text-slate-400 font-medium">Loading EventHub...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Admin Protected Route Component
const AdminProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-full border-4 border-purple-500 border-t-transparent animate-spin" />
          <p className="text-xs text-slate-400 font-medium">Verifying admin credentials...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

const App = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Toaster
        position="top-right"
        reverseOrder={false}
        toastOptions={{
          duration: 3500,
          style: {
            background: "#1e1b4b",
            color: "#ffffff",
            border: "1px solid #4338ca",
            borderRadius: "1rem",
            fontSize: "13px",
          },
          success: {
            iconTheme: {
              primary: "#10b981",
              secondary: "#ffffff",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#ffffff",
            },
          },
        }}
      />

      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans antialiased selection:bg-purple-900 selection:text-purple-200">
        <Navbar />

        <main className="flex-grow">
          <Routes>
            {/* Public Routes - Accessible to all users without login */}
            <Route path="/" element={<Home />} />
            <Route
              path="/explore"
              element={
                <ProtectedRoute>
                  <Navigate to="/dashboard?tab=explore" replace />
                </ProtectedRoute>
              }
            />
            <Route path="/about-us" element={<About />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Redirects for removed or alternate routes */}
            <Route path="/contact" element={<Navigate to="/" replace />} />
            <Route path="/support" element={<Navigate to="/" replace />} />
            <Route path="/features" element={<Navigate to="/" replace />} />

            {/* User Dashboard & Features (Protected for authenticated users) */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/create-event"
              element={
                <ProtectedRoute>
                  <Navigate to="/dashboard?tab=create" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-events"
              element={
                <ProtectedRoute>
                  <Navigate to="/dashboard?tab=my-events" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-tickets"
              element={
                <ProtectedRoute>
                  <Navigate to="/dashboard?tab=tickets" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-registrations"
              element={
                <ProtectedRoute>
                  <Navigate to="/dashboard?tab=registrations" replace />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Navigate to="/dashboard?tab=profile" replace />
                </ProtectedRoute>
              }
            />

            {/* Legacy redirect aliases */}
            <Route
              path="/customer/dashboard"
              element={<Navigate to="/dashboard" replace />}
            />
            <Route
              path="/organizer/dashboard"
              element={<Navigate to="/dashboard?tab=my-events" replace />}
            />
            <Route
              path="/organizer/create-event"
              element={<Navigate to="/dashboard?tab=create" replace />}
            />
            {/* Admin Portal & Moderation Dashboard */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <AdminProtectedRoute>
                  <AdminDashboard />
                </AdminProtectedRoute>
              }
            />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

            {/* Fallback unknown routes - redirect directly to Home / Dashboard */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
};

export default App;
