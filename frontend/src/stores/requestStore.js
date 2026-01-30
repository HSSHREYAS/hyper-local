import { create } from 'zustand';

const useRequestStore = create((set) => ({
    requests: [],
    activeRequest: null,

    setRequests: (requests) => set({ requests }),

    setActiveRequest: (request) => set({ activeRequest: request }),

    addRequest: (request) => set((state) => ({
        requests: [...state.requests, request]
    })),

    updateRequest: (id, updates) => set((state) => ({
        requests: state.requests.map(req =>
            req.id === id ? { ...req, ...updates } : req
        ),
        activeRequest: state.activeRequest?.id === id
            ? { ...state.activeRequest, ...updates }
            : state.activeRequest
    })),

    removeRequest: (id) => set((state) => ({
        requests: state.requests.filter(req => req.id !== id)
    })),
}));

export default useRequestStore;
