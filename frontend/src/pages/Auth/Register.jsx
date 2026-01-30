import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, Mail, Lock, User, MapPin } from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import GlassCard from '../../components/core/GlassCard';
import NeonButton from '../../components/core/NeonButton';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        location: { type: 'Point', coordinates: [-74.006, 40.7128] }, // Default NYC
        skills_offered: [],
        skills_requested: [],
    });
    const [skillInput, setSkillInput] = useState('');
    const { register, loading, error } = useAuthStore();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const addSkill = (type) => {
        if (skillInput.trim()) {
            setFormData({
                ...formData,
                [type]: [...formData[type], skillInput.trim()],
            });
            setSkillInput('');
        }
    };

    const removeSkill = (type, index) => {
        setFormData({
            ...formData,
            [type]: formData[type].filter((_, idx) => idx !== index),
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            alert('Passwords do not match');
            return;
        }

        const success = await register(formData);
        if (success) {
            navigate('/');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 py-12">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl"
            >
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-extrabold text-gradient mb-2">Join HyperLocal</h1>
                    <p className="text-slate-400">Start your skill exchange journey</p>
                </div>

                <GlassCard>
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <UserPlus className="text-primary" />
                        Create Account
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full pl-11 pr-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full pl-11 pr-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                        placeholder="your@email.com"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="w-full pl-11 pr-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                        placeholder="••••••••"
                                        required
                                        minLength={6}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">Confirm Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        className="w-full pl-11 pr-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                        placeholder="••••••••"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Skills I Can Offer</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={skillInput}
                                    onChange={(e) => setSkillInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('skills_offered'))}
                                    className="flex-1 px-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                    placeholder="e.g., Python tutoring"
                                />
                                <NeonButton
                                    type="button"
                                    onClick={() => addSkill('skills_offered')}
                                    variant="primary"
                                    size="md"
                                >
                                    Add
                                </NeonButton>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {formData.skills_offered.map((skill, idx) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm flex items-center gap-1"
                                    >
                                        {skill}
                                        <button onClick={() => removeSkill('skills_offered', idx)} className="ml-1 hover:text-accent">×</button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-accent/10 border border-accent/20 rounded-xl text-accent text-sm">
                                {error}
                            </div>
                        )}

                        <NeonButton
                            type="submit"
                            variant="primary"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </NeonButton>
                    </form>

                    <div className="mt-6 text-center text-sm">
                        <span className="text-slate-400">Already have an account? </span>
                        <Link to="/login" className="text-primary hover:underline font-medium">
                            Login
                        </Link>
                    </div>
                </GlassCard>
            </motion.div>
        </div>
    );
};

export default Register;
