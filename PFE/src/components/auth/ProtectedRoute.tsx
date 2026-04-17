import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-riot-obsidian">
                <Loader2 className="w-10 h-10 text-logo-blue animate-spin" />
            </div>
        );
    }

    if (!isAuthenticated) {
        // Redirect to home if not logged in
        // We could also pass state to open the login modal automatically
        return <Navigate to="/?login=true" state={{ from: location }} replace />;
    }

    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        // Redirect to their appropriate dashboard if they have the wrong role
        if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
        if (user.role === 'TRAINER') return <Navigate to="/trainer-dashboard" replace />;
        if (user.role === 'STUDENT') {
            if (!user.isVerified || !user.isPaymentVerified) {
                return <Navigate to="/verify" replace />;
            }
            return <Navigate to="/student-dashboard" replace />;
        }
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
