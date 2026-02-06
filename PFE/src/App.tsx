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


function App() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const toggleAuthModal = () => setIsAuthModalOpen(!isAuthModalOpen);

  return (
    <div className="min-h-screen bg-riot-obsidian text-white selection:bg-riot-teal/30">
      <Navbar onJoinPortal={toggleAuthModal} />
      <main>
        <Hero onStartLearning={toggleAuthModal} />
        <Ecosystem />
        <Features />
        <StrategicInsights />
        <LiveClasses />
        <Courses />
        <Testimonials />
        <CTA onStartClicked={toggleAuthModal} />

        <Footer />
      </main>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}

export default App;
