import React from 'react';
import { motion } from 'framer-motion';

const TrustGauge = ({ score, size = 'md' }) => {
    const sizes = {
        sm: { width: 80, strokeWidth: 8, fontSize: 'text-xl' },
        md: { width: 120, strokeWidth: 10, fontSize: 'text-3xl' },
        lg: { width: 160, strokeWidth: 12, fontSize: 'text-4xl' },
    };

    const { width, strokeWidth, fontSize } = sizes[size];
    const radius = (width - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    const getColor = (score) => {
        if (score >= 80) return '#10B981';
        if (score >= 50) return '#6366F1';
        return '#F43F5E';
    };

    return (
        <div className="relative inline-flex items-center justify-center">
            <svg width={width} height={width} className="transform -rotate-90">
                {/* Background circle */}
                <circle
                    cx={width / 2}
                    cy={width / 2}
                    r={radius}
                    stroke="#1E293B"
                    strokeWidth={strokeWidth}
                    fill="none"
                />

                {/* Progress circle */}
                <motion.circle
                    cx={width / 2}
                    cy={width / 2}
                    r={radius}
                    stroke={getColor(score)}
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    strokeLinecap="round"
                />
            </svg>

            {/* Score text */}
            <div className={`absolute inset-0 flex items-center justify-center ${fontSize} font-extrabold`}>
                {score.toFixed(1)}
            </div>
        </div>
    );
};

export default TrustGauge;
