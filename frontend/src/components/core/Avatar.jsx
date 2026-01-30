import React from 'react';

const Avatar = ({ src, alt, size = 'md', trustScore = 0, className = '' }) => {
    const sizes = {
        sm: 'w-10 h-10',
        md: 'w-16 h-16',
        lg: 'w-24 h-24',
        xl: 'w-32 h-32',
    };

    // Ring color based on trust score
    const getRingColor = (score) => {
        if (score >= 80) return 'ring-primary';
        if (score >= 50) return 'ring-secondary';
        if (score >= 20) return 'ring-accent';
        return 'ring-slate-400';
    };

    return (
        <div className={`relative ${className}`}>
            <div className={`${sizes[size]} rounded-full ring-4 ${getRingColor(trustScore)} overflow-hidden`}>
                {src ? (
                    <img
                        src={src}
                        alt={alt}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-xl">
                        {alt?.charAt(0).toUpperCase()}
                    </div>
                )}
            </div>
            {trustScore > 0 && (
                <div className="absolute -bottom-1 -right-1 bg-glass/90 backdrop-blur-sm px-2 py-0.5 rounded-full text-xs font-bold border border-white/10">
                    {trustScore}
                </div>
            )}
        </div>
    );
};

export default Avatar;
