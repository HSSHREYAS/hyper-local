import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, User } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Navbar from '../components/core/Navbar';
import GlassCard from '../components/core/GlassCard';
import useAuthStore from '../stores/authStore';
import { locationAPI } from '../services/api';

// Fix default marker icon issue with Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const MapView = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [nearbyUsers, setNearbyUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [center, setCenter] = useState([40.7128, -74.006]); // Default NYC

    useEffect(() => {
        loadNearbyUsers();
    }, []);

    const loadNearbyUsers = async () => {
        try {
            // Get user's current location or use default
            let lng = -74.006;
            let lat = 40.7128;

            if (user?.location?.coordinates) {
                [lng, lat] = user.location.coordinates;
                setCenter([lat, lng]);
            }

            // Fetch nearby users (within 10km)
            const response = await locationAPI.getNearby({
                longitude: lng,
                latitude: lat,
                max_distance: 10000
            });
            setNearbyUsers(response.data || []);
        } catch (error) {
            console.error('Error loading nearby users:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 pt-24 pb-8">
                <button
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
                >
                    <ArrowLeft size={20} />
                    Back to Dashboard
                </button>

                <h1 className="text-4xl font-bold mb-6 flex items-center gap-3">
                    <MapPin className="text-primary" />
                    Discover Nearby Skills
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Map */}
                    <div className="lg:col-span-2">
                        <GlassCard className="p-0 overflow-hidden h-[600px]">
                            {loading ? (
                                <div className="flex items-center justify-center h-full">
                                    <div className="text-center">
                                        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                        <p className="text-slate-400">Loading map...</p>
                                    </div>
                                </div>
                            ) : (
                                <MapContainer
                                    center={center}
                                    zoom={13}
                                    style={{ height: '100%', width: '100%' }}
                                    className="z-0"
                                >
                                    <TileLayer
                                        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                    />

                                    {/* Current user marker */}
                                    {user?.location?.coordinates && (
                                        <Marker position={[user.location.coordinates[1], user.location.coordinates[0]]}>
                                            <Popup>
                                                <div className="text-center">
                                                    <strong>You are here</strong>
                                                    <p className="text-sm text-gray-600">{user.name}</p>
                                                </div>
                                            </Popup>
                                        </Marker>
                                    )}

                                    {/* Nearby users markers */}
                                    {nearbyUsers.map((nearbyUser, idx) => (
                                        nearbyUser.location?.coordinates && (
                                            <Marker
                                                key={idx}
                                                position={[nearbyUser.location.coordinates[1], nearbyUser.location.coordinates[0]]}
                                            >
                                                <Popup>
                                                    <div className="min-w-[200px]">
                                                        <h3 className="font-bold mb-1">{nearbyUser.name}</h3>
                                                        <p className="text-xs text-gray-600 mb-2">
                                                            Trust Score: {nearbyUser.trust_score?.toFixed(1) || 0}
                                                        </p>
                                                        <div className="text-sm">
                                                            <strong className="text-xs">Skills:</strong>
                                                            <div className="flex flex-wrap gap-1 mt-1">
                                                                {nearbyUser.skills_offered?.slice(0, 3).map((skill, i) => (
                                                                    <span key={i} className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
                                                                        {skill}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </Popup>
                                            </Marker>
                                        )
                                    ))}
                                </MapContainer>
                            )}
                        </GlassCard>
                    </div>

                    {/* Sidebar - Nearby Users List */}
                    <div>
                        <GlassCard>
                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <User className="text-secondary" size={20} />
                                Nearby Users ({nearbyUsers.length})
                            </h2>

                            <div className="space-y-3 max-h-[540px] overflow-y-auto">
                                {nearbyUsers.length === 0 ? (
                                    <p className="text-slate-400 text-sm text-center py-8">
                                        No users found nearby
                                    </p>
                                ) : (
                                    nearbyUsers.map((nearbyUser, idx) => (
                                        <div
                                            key={idx}
                                            className="p-3 bg-glass/30 rounded-xl hover:bg-glass/50 transition-colors cursor-pointer"
                                        >
                                            <div className="flex items-start justify-between mb-2">
                                                <div>
                                                    <h3 className="font-bold">{nearbyUser.name}</h3>
                                                    <p className="text-xs text-slate-400">
                                                        Trust Score: <span className="text-primary">{nearbyUser.trust_score?.toFixed(1) || 0}</span>
                                                    </p>
                                                </div>
                                                <span className="text-xs text-slate-500">
                                                    {nearbyUser.distance ? `${(nearbyUser.distance / 1000).toFixed(1)}km` : 'N/A'}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap gap-1">
                                                {nearbyUser.skills_offered?.slice(0, 2).map((skill, i) => (
                                                    <span
                                                        key={i}
                                                        className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))}
                                                {nearbyUser.skills_offered?.length > 2 && (
                                                    <span className="text-xs px-2 py-1 text-slate-400">
                                                        +{nearbyUser.skills_offered.length - 2} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </GlassCard>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MapView;
