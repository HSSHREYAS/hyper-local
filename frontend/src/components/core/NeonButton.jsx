import React from 'react';
import { motion } from 'framer-motion';

const NeonButton = ({
    children,
    onClick,
    variant = 'primary',
    size = 'md',
    className = '',
    disabled = false,
    ...props
}) => {
    const variants = {
        primary: 'bg-primary hover:bg-primary/90 neon-glow-primary',
        secondary: 'bg-secondary hover:bg-secondary/90 neon-glow-secondary',
        accent: 'bg-accent hover:bg-accent/90',
        outline: 'border-2 border-primary text-primary hover:bg-primary hover:text-white',
    };

    const sizes = {
        sm: 'px-4 py-2 text-sm',
        md: 'px-6 py-3 text-base',
        lg: 'px-8 py-4 text-lg',
    };

    return (
        <motion.button
            whileHover={{ scale: disabled ? 1 : 1.05 }}
            whileTap={{ scale: disabled ? 1 : 0.95 }}
            className={`
        ${variants[variant]}
        ${sizes[size]}
        rounded-full font-semibold transition-all duration-300
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
            onClick={onClick}
            disabled={disabled}
            {...props}
        >
            {children}
        </motion.button>
    );
};

export default NeonButton;
