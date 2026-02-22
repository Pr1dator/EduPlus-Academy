import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Hero from './components/home/Hero';
import Ecosystem from './components/home/Ecosystem';
import Features from './components/home/Features';
import StrategicInsights from './components/home/StrategicInsights';
import LiveClasses from './components/home/LiveClasses';
import Courses from './components/home/Courses';
import PacksSection from './components/home/PacksSection';
import Testimonials from './components/home/Testimonials';
import CTA from './components/home/CTA';
import AuthModal from './components/auth/AuthModal';
import { useState } from 'react';
import StudentDashboard from './pages/student/StudentDashboard';
import TrainerDashboard from './pages/trainer/TrainerDashboard';
import { AuthProvider } from './context/AuthContext';
import AdminDashboard from './pages/admin/AdminDashboard';
import SignupPage from './pages/auth/SignupPage';
import LanguageTest from './pages/shared/LanguageTest';

const LandingPage = () => (
  <main>
    <Hero />
    <Ecosystem />
    <Features />
    <StrategicInsights />
    <PacksSection />
    <LiveClasses />
    <Courses />
    <Testimonials />
    <CTA onStartClicked={() => window.location.href = '/signup'} />
    <Footer />
  </main>
);

function AppContent() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const navigate = useNavigate();

  const toggleAuthModal = () => setIsAuthModalOpen(!isAuthModalOpen);

  const handleAuthSuccess = (role: 'STUDENT' | 'TRAINER' | 'ADMIN') => {
    setIsAuthModalOpen(false);
    if (role === 'STUDENT') {
      navigate('/student-dashboard');
    } else if (role === 'TRAINER') {
      navigate('/trainer-dashboard');
    } else if (role === 'ADMIN') {
      navigate('/admin');
    }
  };

  return (
    <div className="min-h-screen bg-riot-obsidian text-white selection:bg-riot-teal/30">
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
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;
