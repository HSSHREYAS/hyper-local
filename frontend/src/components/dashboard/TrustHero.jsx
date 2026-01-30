import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Award, Star } from 'lucide-react';

const TrustHero = ({ score = 0, rank = 0, totalExchanges = 0, growth = 0 }) => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full p-8 rounded-3xl overflow-hidden bg-gradient-to-br from-glass/50 to-glass/30 border border-white/10 backdrop-blur-xl shadow-2xl"
        >
            {/* Background Glow Effect */}
            <div className="absolute top-[-50%] left-[-20%] w-64 h-64 bg-primary/20 rounded-full blur-3xl" />

            <div className="relative z-10 flex flex-col items-center">
                <span className="text-slate-400 text-sm font-medium tracking-widest uppercase mb-2">
                    Current Trust Score
                </span>

                <motion.h1
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                    className="text-7xl font-extrabold text-white tracking-tight drop-shadow-lg"
                >
                    {score.toFixed(1)}
                </motion.h1>

                {growth !== 0 && (
                    <div className="flex items-center gap-2 mt-3 bg-white/5 px-4 py-1.5 rounded-full border border-white/5">
                        <TrendingUp className="text-primary" size={16} />
                        <span className="text-primary font-bold text-sm">+{growth.toFixed(1)}%</span>
                        <span className="text-slate-400 text-xs">Since last exchange</span>
                    </div>
                )}

                <div className="mt-8 w-full flex justify-around px-4 border-t border-white/5 pt-6">
                    <div className="text-center">
                        <div className="flex items-center justify-center gap-2 mb-1">
                            <Award className="text-primary" size={18} />
                            <p className="text-xs text-slate-400">Rank</p>
                        </div>
                        <p className="text-white font-bold text-xl">#{rank}</p>
                    </div>

                    <div className="text-center">
                        <div className="flex items-center justify-center gap-2 mb-1">
                            <Star className="text-secondary" size={18} />
                            <p className="text-xs text-slate-400">Exchanges</p>
                        </div>
                        <p className="text-white font-bold text-xl">{totalExchanges}</p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default TrustHero;
