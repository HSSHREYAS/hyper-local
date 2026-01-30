import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Map, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const ActionBar = () => {
    const navigate = useNavigate();

    const actions = [
        { icon: Search, label: 'Find Help', color: 'bg-primary', path: '/explore' },
        { icon: Plus, label: 'Offer Skill', color: 'bg-secondary', path: '/add-skill' },
        { icon: Map, label: 'Map', color: 'bg-accent', path: '/map' },
        { icon: MessageCircle, label: 'Messages', color: 'bg-primary', path: '/messages' },
    ];

    return (
        <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50"
        >
            <div className="glass-card px-4 py-3 flex items-center gap-2">
                {actions.map((action, idx) => (
                    <motion.button
                        key={idx}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => navigate(action.path)}
                        className={`
              ${action.color} p-4 rounded-full neon-glow-primary
              hover:opacity-90 transition-opacity relative group
            `}
                        title={action.label}
                    >
                        <action.icon size={24} />
                        <span className="absolute -top-10 left-1/2 transform -translate-x-1/2 
                           bg-glass/90 backdrop-blur-sm px-3 py-1 rounded-lg text-xs
                           opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            {action.label}
                        </span>
                    </motion.button>
                ))}
            </div>
        </motion.div>
    );
};

export default ActionBar;
