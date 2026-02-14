import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { isAuthenticated, authService } from '../services/authService';

function ProtectedRoute({ children }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      if (isAuthenticated()) {
        setIsAuth(true);
        setIsLoading(false);
      } else {
        // Try to refresh
        try {
          await authService.refresh();
          setIsAuth(true);
        } catch {
          setIsAuth(false);
        }
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  if (isLoading) {
    return <div>Loading...</div>; // Or a proper loading component
  }

  return isAuth ? children : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
