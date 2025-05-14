import { ReactNode, useEffect } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';

interface LayoutProps {
  children: ReactNode;
  requireAuth?: boolean;
}

export function Layout({ children, requireAuth = false }: LayoutProps) {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  // Enhanced auth check with useEffect for more reliable redirection
  useEffect(() => {
    if (requireAuth && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, requireAuth, navigate]);

  // Handle authentication requirement (immediate check)
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="container mx-auto px-4 py-6 flex-1">{children}</main>
      <Footer />
    </div>
  );
}