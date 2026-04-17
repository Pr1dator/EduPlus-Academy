import { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import About from '../components/home/About';
import AuthModal from '../components/auth/AuthModal';
import { useNavigate } from 'react-router-dom';

const AboutPage = () => {
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const navigate = useNavigate();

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
        <div className="min-h-screen bg-riot-obsidian text-heading">
            <Navbar onJoinPortal={() => setIsAuthModalOpen(true)} />

            <main className="pt-20">
                <About />
            </main>

            <Footer />

            <AuthModal
                isOpen={isAuthModalOpen}
                onClose={() => setIsAuthModalOpen(false)}
                onSuccess={handleAuthSuccess}
            />
        </div>
    );
};

export default AboutPage;
