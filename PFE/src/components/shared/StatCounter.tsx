import { useInView, animate } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';

interface StatCounterProps {
    value: number;
    suffix?: string;
    prefix?: string;
}

const StatCounter = ({ value, suffix = "", prefix = "" }: StatCounterProps) => {
    const [displayValue, setDisplayValue] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        if (isInView) {
            const controls = animate(0, value, {
                duration: 2,
                ease: "easeOut",
                onUpdate: (latest: number) => setDisplayValue(Math.floor(latest))
            });
            return () => controls.stop();
        }
    }, [isInView, value]);

    return <span ref={ref}>{prefix}{displayValue}{suffix}</span>;
};

export default StatCounter;
