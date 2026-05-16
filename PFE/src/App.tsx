import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Hero from './components/home/Hero';
import Ecosystem from './components/home/Ecosystem';
import Features from './components/home/Features';
import StrategicInsights from './components/home/StrategicInsights';
import LiveClasses from './components/home/LiveClasses';

import Testimonials from './components/home/Testimonials';
import CTA from './components/home/CTA';
import ExperienceSection from './components/home/ExperienceSection';
import AuthModal from './components/auth/AuthModal';
import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import StudentDashboard from './pages/student/StudentDashboard';
import TrainerDashboard from './pages/trainer/TrainerDashboard';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import AdminDashboard from './pages/admin/AdminDashboard';
import SignupPage from './pages/auth/SignupPage';
import LanguageTest from './pages/shared/LanguageTest';
import VerifyPage from './pages/auth/VerifyPage';
import PacksPage from './pages/PacksPage';
import AboutPage from './pages/AboutPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import SupportHelper from './components/dashboard/SupportHelper';
import { LiveSessionProvider } from './context/LiveSessionContext';
import PersistentLiveRoom from './components/live/PersistentLiveRoom';

const LandingPage = () => (
  <main>
    <Hero />
    <Ecosystem />
    <Features />
    <StrategicInsights />
    <ExperienceSection />
    <LiveClasses />
    <Testimonials />
    <CTA onStartClicked={() => window.location.href = '/signup'} />
    <Footer />
  </main>
);

function AppContent() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const navigate = useNavigate();
  const toggleAuthModal = () => setIsAuthModalOpen(!isAuthModalOpen);
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('login') === 'true') {
      setIsAuthModalOpen(true);
      // Clean up the URL to prevent re-opening on refresh
      navigate('/', { replace: true });
    }

    // Handle hash scroll
    if (location.hash) {
      const id = location.hash.replace('#', '');
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 500); // Small delay to ensure rendering
    }
  }, [location, navigate]);

  const handleAuthSuccess = (user: any) => {
    setIsAuthModalOpen(false);
    const role = user.role;
    if (role === 'STUDENT') {
      if (!user.isVerified || !user.isPaymentVerified) {
        navigate('/verify');
      } else {
        navigate('/student-dashboard');
      }
    } else if (role === 'TRAINER') {
      navigate('/trainer-dashboard');
    } else if (role === 'ADMIN') {
      navigate('/admin');
    }
  };

  return (
    <div className="min-h-screen bg-riot-obsidian text-heading selection:bg-riot-teal/30 relative">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--color-card)',
            color: 'var(--color-heading)',
            border: '1px solid var(--color-divider)',
            borderRadius: '1rem',
            padding: '16px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            fontSize: '0.875rem',
            fontWeight: 500,
          },
          success: {
            iconTheme: {
              primary: 'var(--color-success)',
              secondary: 'var(--color-card)',
            },
          },
          error: {
            iconTheme: {
              primary: 'var(--color-error)',
              secondary: 'var(--color-card)',
            },
          },
        }}
      />
      <Routes>
        <Route path="/" element={
          <>
            <Navbar onJoinPortal={toggleAuthModal} />
            <LandingPage />
            <AuthModal
              isOpen={isAuthModalOpen}
              onClose={() => setIsAuthModalOpen(false)}
              onSuccess={handleAuthSuccess}
            />
          </>
        } />
        <Route path="/student-dashboard" element={
          <ProtectedRoute allowedRoles={['STUDENT']}>
            <StudentDashboard />
          </ProtectedRoute>
        } />
        <Route path="/trainer-dashboard" element={
          <ProtectedRoute allowedRoles={['TRAINER']}>
            <TrainerDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/language-test" element={<LanguageTest />} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route path="/packs" element={
          <>
            <Navbar onJoinPortal={toggleAuthModal} />
            <PacksPage />
            <AuthModal
              isOpen={isAuthModalOpen}
              onClose={() => setIsAuthModalOpen(false)}
              onSuccess={handleAuthSuccess}
            />
          </>
        } />
        <Route path="/about" element={
          <>
            <AboutPage />
          </>
        } />
      </Routes>
      {/* Only show floating help on public pages */}
      {!location.pathname.startsWith('/student-dashboard') && 
       !location.pathname.startsWith('/trainer-dashboard') && 
       !location.pathname.startsWith('/admin') && (
        <SupportHelper />
      )}
      
      {/* Persistent Live Session Layer */}
      <div className="fixed bottom-0 right-0 z-[9999] pointer-events-none">
        <div className="pointer-events-auto">
          <PersistentLiveRoom />
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <LiveSessionProvider>
          <Router>
            <AppContent />
          </Router>
        </LiveSessionProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
