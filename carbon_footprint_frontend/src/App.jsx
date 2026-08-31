import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Register from "./components/Register";
import LoginPage from "./pages/LoginPage";
import ProtectedRoute from "./components/ProtectedRoute";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminActivityTypes from "./pages/admin/AdminActivityTypes";
import AdminEmissionFactors from "./pages/admin/AdminEmissionFactors";
import UserLayout from "./pages/user/UserLayout";
import UserDashboard from "./pages/user/UserDashboard";
import SustainabilityInsights from "./pages/user/SustainabilityInsights";
import LogActivity from "./pages/user/LogActivity";
import ActivityHistory from "./pages/user/ActivityHistory";
import UserProfile from "./pages/user/UserProfile";
import Goals from "./pages/user/Goals";
import Articles from "./pages/user/Articles";
import ArticleDetails from "./pages/user/ArticleDetails";
import AdminArticles from "./pages/admin/AdminArticles";
import AdminEmissionLimits from "./pages/admin/AdminEmissionLimits";

function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Home />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/reset-password"
        element={<ResetPasswordPage />}
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute requireAdmin>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="activity-types" element={<AdminActivityTypes />} />
        <Route path="emission-factors" element={<AdminEmissionFactors />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="articles" element={<AdminArticles />} />
        <Route path="emission-limits" element={<AdminEmissionLimits />} />
      </Route>

      <Route
        path="/user"
        element={
          <ProtectedRoute>
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<UserDashboard />} />
        <Route path="log-activity" element={<LogActivity />} />
        <Route path="history" element={<ActivityHistory />} />
        <Route path="profile" element={<UserProfile />} />
        <Route path="goals" element={<Goals />} />
        <Route path="insights" element={<SustainabilityInsights />} />
        <Route path="articles" element={<Articles />} />
        <Route path="articles/:slug" element={<ArticleDetails />} />
      </Route>

    </Routes>
  );
}

export default App;