import React from 'react';
import { motion } from 'framer-motion';

interface CubeCardProps {
    children: React.ReactNode;
    className?: string;
    delay?: number;
    disableHover?: boolean;
}

const CubeCard = ({ children, className = '', delay = 0, disableHover = false }: CubeCardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay }}
            className={`cube-container ${className}`}
        >
            <motion.div
                className="cube-3d group h-full"
                whileHover={disableHover ? {} : {
                    rotateX: 2,
                    rotateY: -2,
                    translateY: -5,
                    scale: 1.02
                }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
                <div className={`${disableHover ? '' : 'premium-card'} h-full p-6 relative z-10 ${disableHover ? 'bg-white/[0.02] border border-white/10 rounded-[1.5rem]' : ''} ${className.includes('overflow-visible') ? 'overflow-visible' : ''}`}>
                    {/* Subtle side highlight for 3D effect */}
                    <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-white/10 to-transparent rounded-r-2xl" />
                    <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-white/10 to-transparent rounded-b-2xl" />

                    {children}
                </div>

                {/* Bottom Shadow Overlay for 3D depth - Blue-Yellow Mix */}
                {!disableHover && (
                    <div className="absolute inset-0 bg-gradient-to-br from-riot-blue/20 to-logo-yellow/20 blur-2xl -z-10 opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
            </motion.div>
        </motion.div>
    );
};

export default CubeCard;
