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
import AuthModal from './components/auth/AuthModal';
import { useState, useEffect } from 'react';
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

const LandingPage = () => (
  <main>
    <Hero />
    <Ecosystem />
    <Features />
    <StrategicInsights />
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
    <div className="min-h-screen bg-riot-obsidian text-heading selection:bg-riot-teal/30">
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
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/trainer-dashboard" element={<TrainerDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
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
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <AppContent />
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
