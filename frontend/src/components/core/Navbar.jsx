import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, LogOut, User, Settings } from 'lucide-react';
import useAuthStore from '../../stores/authStore';
import Avatar from './Avatar';

const Navbar = () => {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const [showMenu, setShowMenu] = React.useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass-card mx-4 mt-4">
            <div className="px-6 py-4 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="text-2xl font-extrabold text-gradient">
                    HyperLocal
                </Link>

                {/* User menu */}
                <div className="relative">
                    <button
                        onClick={() => setShowMenu(!showMenu)}
                        className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                    >
                        <span className="text-sm font-medium hidden sm:block">{user.name}</span>
                        <Avatar
                            alt={user.name}
                            size="sm"
                            trustScore={user.trust_score}
                        />
                    </button>

                    {/* Dropdown menu */}
                    {showMenu && (
                        <div className="absolute right-0 mt-2 w-48 glass-card py-2">
                            <Link
                                to="/profile"
                                className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 transition-colors"
                                onClick={() => setShowMenu(false)}
                            >
                                <User size={18} />
                                <span>Profile</span>
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 px-4 py-2 hover:bg-white/5 transition-colors w-full text-left text-accent"
                            >
                                <LogOut size={18} />
                                <span>Logout</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
