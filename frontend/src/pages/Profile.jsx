import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/core/Navbar';
import GlassCard from '../components/core/GlassCard';
import useAuthStore from '../stores/authStore';
import TrustGauge from '../components/core/TrustGauge';

const Profile = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="max-w-4xl mx-auto px-4 pt-24">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
                >
                    <ArrowLeft size={20} />
                    Back to Dashboard
                </button>

                <GlassCard>
                    <div className="text-center mb-8">
                        <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center text-3xl font-bold">
                            {user?.name?.[0]?.toUpperCase()}
                        </div>
                        <h1 className="text-3xl font-bold mb-2">{user?.name}</h1>
                        <p className="text-slate-400">{user?.email}</p>
                    </div>

                    <div className="flex justify-center mb-8">
                        <div className="text-center">
                            <p className="text-slate-400 text-sm mb-2">Trust Score</p>
                            <TrustGauge score={user?.trust_score || 0} size="lg" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="text-center p-4 bg-glass/30 rounded-xl">
                            <p className="text-slate-400 text-sm mb-1">Total Exchanges</p>
                            <p className="text-2xl font-bold text-primary">{user?.total_exchanges || 0}</p>
                        </div>
                        <div className="text-center p-4 bg-glass/30 rounded-xl">
                            <p className="text-slate-400 text-sm mb-1">Completion Rate</p>
                            <p className="text-2xl font-bold text-secondary">
                                {user?.completion_rate ? `${user.completion_rate.toFixed(0)}%` : '0%'}
                            </p>
                        </div>
                    </div>

                    <div className="mb-6">
                        <h3 className="font-bold mb-3">Skills I Offer</h3>
                        <div className="flex flex-wrap gap-2">
                            {user?.skills_offered?.length > 0 ? (
                                user.skills_offered.map((skill, idx) => (
                                    <span key={idx} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                                        {skill}
                                    </span>
                                ))
                            ) : (
                                <p className="text-slate-400 text-sm">No skills added yet</p>
                            )}
                        </div>
                    </div>

                    <div className="text-center text-slate-500 text-sm pt-6 border-t border-white/10">
                        Profile editing coming soon!
                    </div>
                </GlassCard>
            </div>
        </div>
    );
};

export default Profile;
