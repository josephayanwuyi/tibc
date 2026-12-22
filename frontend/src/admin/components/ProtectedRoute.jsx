import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../shared/context/AuthContext";
import { adminRoutePath } from "../../shared/lib/siteMode";
import { LoadingSpinner } from "../../shared/components/UIPrimitives";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fff8f6]">
        <LoadingSpinner label="Verifying church session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={adminRoutePath("/login")} state={{ from: location }} replace />;
  }

  return children;
}
