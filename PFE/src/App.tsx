import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Hero from './components/home/Hero';
import Ecosystem from './components/home/Ecosystem';
import Features from './components/home/Features';
import StrategicInsights from './components/home/StrategicInsights';
import LiveClasses from './components/home/LiveClasses';
import Courses from './components/home/Courses';
import Testimonials from './components/home/Testimonials';
import CTA from './components/home/CTA';
import AuthModal from './components/auth/AuthModal';
import { useState } from 'react';
import StudentDashboard from './pages/student/StudentDashboard';
import TrainerDashboard from './pages/trainer/TrainerDashboard';

const LandingPage = ({ onJoinPortal }: { onJoinPortal: () => void }) => (
  <main>
    <Hero onStartLearning={onJoinPortal} />
    <Ecosystem />
    <Features />
    <StrategicInsights />
    <LiveClasses />
    <Courses />
    <Testimonials />
    <CTA onStartClicked={onJoinPortal} />
    <Footer />
  </main>
);

function AppContent() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const navigate = useNavigate();

  const toggleAuthModal = () => setIsAuthModalOpen(!isAuthModalOpen);

  const handleLogin = (role: 'student' | 'trainer') => {
    setIsAuthModalOpen(false);
    if (role === 'student') {
      navigate('/student-dashboard');
    } else {
      navigate('/trainer-dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-riot-obsidian text-white selection:bg-riot-teal/30">
      <Routes>
        <Route path="/" element={
          <>
            <Navbar onJoinPortal={toggleAuthModal} />
            <LandingPage onJoinPortal={toggleAuthModal} />
            <AuthModal
              isOpen={isAuthModalOpen}
              onClose={() => setIsAuthModalOpen(false)}
              onLogin={handleLogin}
            />
          </>
        } />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/trainer-dashboard" element={<TrainerDashboard />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
