import React, { useState } from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { motion, AnimatePresence } from 'framer-motion';
import AdminOverview from './AdminOverview';
import UserManagement from './Users';
import CourseManagement from './Courses';
import PaymentManagement from './Payments';
import AdminBI from './BusinessIntelligence';
import AdminNotifications from './Notifications';
import ClassManagement from '../trainer/ClassManagement';

const AdminDashboard: React.FC = () => {
    const [activeItem, setActiveItem] = useState('overview');

    const renderContent = () => {
        switch (activeItem) {
            case 'overview':
                return <AdminOverview />;
            case 'users':
                return <UserManagement />;
            case 'courses':
                return <CourseManagement />;
            case 'classes':
                return <ClassManagement />;
            case 'payments':
                return <PaymentManagement />;
            case 'bi':
                return <AdminBI />;
            case 'notifications':
                return <AdminNotifications />;
            case 'enrollments':
                return (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
                        <span className="text-4xl mb-4">📝</span>
                        <h3 className="text-xl font-bold italic uppercase tracking-widest text-riot-teal">Gestion des Inscriptions</h3>
                        <p className="text-sm">Le module de gestion des inscriptions est en cours de déploiement.</p>
                    </div>
                );
            case 'profile':
                return (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
                        <span className="text-4xl mb-4">👤</span>
                        <h3 className="text-xl font-bold italic uppercase tracking-widest text-riot-teal">Profil Administrateur</h3>
                        <p className="text-sm">Gérez vos paramètres de sécurité et informations personnelles.</p>
                    </div>
                );
            default:
                return (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
                        <span className="text-4xl mb-4">🚧</span>
                        <h3 className="text-xl font-bold italic uppercase tracking-widest text-riot-teal">En cours de développement</h3>
                        <p className="text-sm">La section "{activeItem}" sera bientôt disponible.</p>
                    </div>
                );
        }
    };

    return (
        <DashboardLayout
            role="admin"
            activeItem={activeItem}
            onItemClick={setActiveItem}
            onLogout={() => window.location.href = '/'}
        >
            <AnimatePresence mode="wait">
                <motion.div
                    key={`admin-${activeItem}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="overflow-hidden"
                >
                    {renderContent()}
                </motion.div>
            </AnimatePresence>
        </DashboardLayout>
    );
};

export default AdminDashboard;
