import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/authStore";
import { ToastContainer } from "./components/ToastContainer";
import { MainLayout } from "./components/MainLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LandingPage } from "./pages/LandingPage";
import { DashboardView } from "./pages/DashboardView";
import { BooksView } from "./pages/BooksView";
import { LoansView } from "./pages/LoansView";
import { TaxonomiesView } from "./pages/TaxonomiesView";
import { UsersView } from "./pages/UsersView";
import { FinesView } from "./pages/FinesView";
import { ProfileView } from "./pages/ProfileView";

export function App() {
  const { user, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <>
      <Routes>
        {/* Public Landing route: if logged in, redirect to dashboard */}
        <Route
          path="/"
          element={user ? <Navigate to="/dashboard" replace /> : <LandingPage />}
        />
        <Route path="/landing" element={<Navigate to="/" replace />} />
        <Route path="/login" element={<Navigate to="/" replace />} />
        <Route path="/register" element={<Navigate to="/" replace />} />

        {/* Protected routes wrapped in MainLayout */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<DashboardView />} />
            <Route path="/books" element={<BooksView />} />
            <Route path="/books/:id" element={<BooksView />} />
            <Route path="/loans" element={<LoansView />} />
            <Route path="/categories" element={<TaxonomiesView />} />
            <Route path="/fines" element={<FinesView />} />
            <Route path="/profile" element={<ProfileView />} />

            {/* Admin-only route */}
            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/users" element={<UsersView />} />
            </Route>
          </Route>
        </Route>

        {/* Catch-all route */}
        <Route
          path="*"
          element={<Navigate to={user ? "/dashboard" : "/"} replace />}
        />
      </Routes>

      <ToastContainer />
    </>
  );
}

export default App;
