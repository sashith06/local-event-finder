import { Navigate } from 'react-router-dom';
import { tokenUtils } from '../api';

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = tokenUtils.isAuthenticated();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default ProtectedRoute;