import { create } from 'zustand';
import { authAPI } from '../services/api';

const useAuthStore = create((set) => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token'),
    loading: false,
    error: null,

    login: async (email, password) => {
        set({ loading: true, error: null });
        try {
            const response = await authAPI.login(email, password);
            const { user, access_token } = response.data;

            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('token', access_token);

            set({
                user,
                token: access_token,
                isAuthenticated: true,
                loading: false
            });

            return true;
        } catch (error) {
            const errorMsg = error.response?.data?.detail || 'Login failed';
            set({ error: errorMsg, loading: false });
            return false;
        }
    },

    register: async (userData) => {
        set({ loading: true, error: null });
        try {
            const response = await authAPI.register(userData);
            const { user, access_token } = response.data;

            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('token', access_token);

            set({
                user,
                token: access_token,
                isAuthenticated: true,
                loading: false
            });

            return true;
        } catch (error) {
            const errorMsg = error.response?.data?.detail || 'Registration failed';
            set({ error: errorMsg, loading: false });
            return false;
        }
    },

    logout: () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        set({ user: null, token: null, isAuthenticated: false });
    },

    updateUser: (userData) => {
        const updatedUser = { ...useAuthStore.getState().user, ...userData };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        set({ user: updatedUser });
    },

    clearError: () => set({ error: null }),
}));

export default useAuthStore;
