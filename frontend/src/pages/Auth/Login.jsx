import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, Mail, Lock } from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import GlassCard from '../../components/core/GlassCard';
import NeonButton from '../../components/core/NeonButton';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login, loading, error } = useAuthStore();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const success = await login(email, password);
        if (success) {
            navigate('/');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md"
            >
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-extrabold text-gradient mb-2">HyperLocal</h1>
                    <p className="text-slate-400">Exchange skills, build community</p>
                </div>

                <GlassCard>
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                        <LogIn className="text-primary" />
                        Welcome Back
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                    placeholder="your@email.com"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                    placeholder="••••••••"
                                    required
                                />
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
                            {loading ? 'Logging in...' : 'Login'}
                        </NeonButton>
                    </form>

                    <div className="mt-6 text-center text-sm">
                        <span className="text-slate-400">Don't have an account? </span>
                        <Link to="/register" className="text-primary hover:underline font-medium">
                            Register
                        </Link>
                    </div>
                </GlassCard>
            </motion.div>
        </div>
    );
};

export default Login;
