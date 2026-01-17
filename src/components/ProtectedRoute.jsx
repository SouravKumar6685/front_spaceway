import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Agar context abhi load ho raha hai, toh loader dikhao blank screen nahi
  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  // Agar user logged in nahi hai, seedha login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Agar logged in hai, toh page dikhao
  return children;
};

export default ProtectedRoute;