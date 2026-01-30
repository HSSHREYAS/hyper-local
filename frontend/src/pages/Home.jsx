import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import useAuthStore from '../stores/authStore';
import { skillsAPI, trustAPI } from '../services/api';
import Navbar from '../components/core/Navbar';
import TrustHero from '../components/dashboard/TrustHero';
import SkillCard from '../components/dashboard/SkillCard';
import ActionBar from '../components/dashboard/ActionBar';
import GlassCard from '../components/core/GlassCard';
import { Sparkles } from 'lucide-react';

const Home = () => {
    const { user, updateUser } = useAuthStore();
    const [skills, setSkills] = useState([]);
    const [trustData, setTrustData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            // Load user's skills
            const skillsRes = await skillsAPI.getMy();
            setSkills(skillsRes.data);

            // Load trust score data
            if (user?.id) {
                const trustRes = await trustAPI.getScore(user.id);
                setTrustData(trustRes.data);

                // Update user in store with latest trust score
                if (trustRes.data.trust_score !== user.trust_score) {
                    updateUser({ trust_score: trustRes.data.trust_score });
                }
            }
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteSkill = async (skill) => {
        if (window.confirm('Are you sure you want to delete this skill?')) {
            try {
                await skillsAPI.delete(skill.id);
                setSkills(skills.filter(s => s.id !== skill.id));
            } catch (error) {
                console.error('Error deleting skill:', error);
            }
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-400">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-32">
            <Navbar />

            <div className="max-w-6xl mx-auto px-4 pt-24">
                {/* Trust Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-12"
                >
                    <TrustHero
                        score={trustData?.trust_score || user?.trust_score || 0}
                        rank={trustData?.rank || 0}
                        totalExchanges={user?.total_exchanges || 0}
                        growth={0}
                    />
                </motion.div>

                {/* My Skills Section */}
                <div className="mb-12">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-3xl font-bold flex items-center gap-2">
                            <Sparkles className="text-primary" />
                            My Skills
                        </h2>
                    </div>

                    {skills.length === 0 ? (
                        <GlassCard className="text-center py-12">
                            <div className="text-slate-400 mb-4">
                                <Sparkles size={48} className="mx-auto mb-4 opacity-50" />
                                <p>You haven't added any skills yet</p>
                                <p className="text-sm mt-2">Click the + button below to add your first skill</p>
                            </div>
                        </GlassCard>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {skills.map((skill, idx) => (
                                <SkillCard
                                    key={skill.id}
                                    skill={skill}
                                    onDelete={handleDeleteSkill}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Trust Score Breakdown */}
                {trustData?.breakdown && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <h2 className="text-2xl font-bold mb-6">Trust Score Breakdown</h2>
                        <GlassCard>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                <div className="text-center">
                                    <p className="text-slate-400 text-sm mb-2">Completion Rate</p>
                                    <p className="text-3xl font-bold text-primary">
                                        {trustData.breakdown.completion_rate.toFixed(0)}%
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-slate-400 text-sm mb-2">Exchanges</p>
                                    <p className="text-3xl font-bold text-secondary">
                                        {trustData.breakdown.exchange_count}
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-slate-400 text-sm mb-2">Avg Feedback</p>
                                    <p className="text-3xl font-bold text-primary">
                                        {trustData.breakdown.avg_feedback.toFixed(1)}/5
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-slate-400 text-sm mb-2">Response</p>
                                    <p className="text-3xl font-bold text-secondary">
                                        {trustData.breakdown.response_score.toFixed(0)}%
                                    </p>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                )}
            </div>

            <ActionBar />
        </div>
    );
};

export default Home;
