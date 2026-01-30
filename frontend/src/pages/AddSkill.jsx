import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import Navbar from '../components/core/Navbar';
import GlassCard from '../components/core/GlassCard';
import NeonButton from '../components/core/NeonButton';
import { skillsAPI } from '../services/api';

const AddSkill = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'coding',
        tags: [],
        availability: '',
    });
    const [tagInput, setTagInput] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const addTag = () => {
        if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
            setFormData({ ...formData, tags: [...formData.tags, tagInput.trim()] });
            setTagInput('');
        }
    };

    const removeTag = (index) => {
        setFormData({
            ...formData,
            tags: formData.tags.filter((_, idx) => idx !== index),
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await skillsAPI.create(formData);
            navigate('/');
        } catch (error) {
            console.error('Error creating skill:', error);
            alert('Failed to create skill');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen pb-20">
            <Navbar />

            <div className="max-w-2xl mx-auto px-4 pt-24">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
                >
                    <ArrowLeft size={20} />
                    Back to Dashboard
                </button>

                <GlassCard>
                    <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
                        <Plus className="text-primary" />
                        Add New Skill
                    </h1>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">Skill Title *</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="e.g., Python Programming Tutoring"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Description *</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                className="w-full px-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="Describe what you can offer..."
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Category *</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="coding">Coding</option>
                                <option value="music">Music</option>
                                <option value="tutoring">Tutoring</option>
                                <option value="repair">Repair</option>
                                <option value="design">Design</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Tags</label>
                            <div className="flex gap-2 mb-2">
                                <input
                                    type="text"
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                                    className="flex-1 px-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                    placeholder="Add tags (e.g., python, beginner-friendly)"
                                />
                                <NeonButton type="button" onClick={addTag} variant="primary">
                                    Add
                                </NeonButton>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {formData.tags.map((tag, idx) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm flex items-center gap-1"
                                    >
                                        #{tag}
                                        <button onClick={() => removeTag(idx)} className="hover:text-accent">×</button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Availability</label>
                            <input
                                type="text"
                                name="availability"
                                value={formData.availability}
                                onChange={handleChange}
                                className="w-full px-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="e.g., Weekends, Evenings"
                            />
                        </div>

                        <NeonButton
                            type="submit"
                            variant="primary"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading ? 'Creating...' : 'Create Skill'}
                        </NeonButton>
                    </form>
                </GlassCard>
            </div>
        </div>
    );
};

export default AddSkill;
