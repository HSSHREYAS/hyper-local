import React from 'react';
import { motion } from 'framer-motion';
import { Code, Music, Book, Wrench, MoreVertical, Edit, Trash2 } from 'lucide-react';
import GlassCard from '../core/GlassCard';

const iconMap = {
    coding: Code,
    music: Music,
    tutoring: Book,
    repair: Wrench,
};

const SkillCard = ({ skill, onEdit, onDelete }) => {
    const [showMenu, setShowMenu] = React.useState(false);
    const Icon = iconMap[skill.category?.toLowerCase()] || Code;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
            className="relative"
        >
            <GlassCard className="p-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                        <div className="p-3 rounded-xl bg-primary/10 text-primary">
                            <Icon size={24} />
                        </div>

                        <div className="flex-1">
                            <h3 className="font-bold text-lg mb-1">{skill.title}</h3>
                            <p className="text-slate-400 text-sm line-clamp-2 mb-2">
                                {skill.description}
                            </p>

                            <div className="flex flex-wrap gap-2 mb-2">
                                {skill.tags?.slice(0, 3).map((tag, idx) => (
                                    <span
                                        key={idx}
                                        className="px-2 py-1 rounded-full bg-secondary/10 text-secondary text-xs font-medium"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>

                            <div className="flex items-center gap-4 text-xs text-slate-400">
                                <span className="flex items-center gap-1">
                                    <div className={`w-2 h-2 rounded-full ${skill.is_active ? 'bg-primary' : 'bg-slate-400'}`} />
                                    {skill.is_active ? 'Active' : 'Inactive'}
                                </span>
                                <span>{skill.availability}</span>
                            </div>
                        </div>
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                        >
                            <MoreVertical size={18} />
                        </button>

                        {showMenu && (
                            <div className="absolute right-0 mt-2 w-32 glass-card py-1 z-10">
                                <button
                                    onClick={() => {
                                        onEdit?.(skill);
                                        setShowMenu(false);
                                    }}
                                    className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 w-full text-left text-sm"
                                >
                                    <Edit size={14} />
                                    Edit
                                </button>
                                <button
                                    onClick={() => {
                                        onDelete?.(skill);
                                        setShowMenu(false);
                                    }}
                                    className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 w-full text-left text-sm text-accent"
                                >
                                    <Trash2 size={14} />
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </GlassCard>
        </motion.div>
    );
};

export default SkillCard;
