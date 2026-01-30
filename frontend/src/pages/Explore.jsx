import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/core/Navbar';
import GlassCard from '../components/core/GlassCard';
import NeonButton from '../components/core/NeonButton';

const Explore = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="max-w-6xl mx-auto px-4 pt-24">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
                >
                    <ArrowLeft size={20} />
                    Back to Dashboard
                </button>

                <GlassCard className="text-center py-20">
                    <h1 className="text-4xl font-bold mb-4">🔍 Explore Skills</h1>
                    <p className="text-slate-400 mb-8">
                        Browse and search for skills offered by people in your area
                    </p>
                    <div className="text-slate-500 text-sm">
                        This feature is coming soon! Check back later.
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default Explore;
