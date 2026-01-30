import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, MessageCircle, User } from 'lucide-react';
import Navbar from '../components/core/Navbar';
import GlassCard from '../components/core/GlassCard';
import NeonButton from '../components/core/NeonButton';
import useAuthStore from '../stores/authStore';
import { chatAPI } from '../services/api';
import WebSocketService from '../services/websocket';

const Messages = () => {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);
    const wsRef = useRef(null);

    useEffect(() => {
        loadConversations();

        return () => {
            if (wsRef.current) {
                wsRef.current.disconnect();
            }
        };
    }, []);

    useEffect(() => {
        if (selectedConversation) {
            loadMessages(selectedConversation.request_id);
            connectWebSocket(selectedConversation.request_id);
        }
    }, [selectedConversation]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const loadConversations = async () => {
        try {
            // For demo, create mock conversations
            setConversations([
                {
                    request_id: 'demo-1',
                    name: 'John Doe',
                    last_message: 'Hey, are you available this weekend?',
                    timestamp: new Date(),
                    unread: 2
                },
                {
                    request_id: 'demo-2',
                    name: 'Jane Smith',
                    last_message: 'Thanks for helping me with Python!',
                    timestamp: new Date(Date.now() - 3600000),
                    unread: 0
                }
            ]);
        } catch (error) {
            console.error('Error loading conversations:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadMessages = async (requestId) => {
        try {
            const response = await chatAPI.getHistory(requestId);
            setMessages(response.data || []);
        } catch (error) {
            console.error('Error loading messages:', error);
            // For demo, set mock messages
            setMessages([
                {
                    sender_id: user?.id === 'demo-user' ? 'other-user' : 'demo-user',
                    sender_name: selectedConversation.name,
                    content: 'Hi! I saw you offer Python tutoring.',
                    timestamp: new Date(Date.now() - 7200000),
                },
                {
                    sender_id: user?.id || 'me',
                    sender_name: user?.name || 'You',
                    content: 'Yes! I can help you with that.',
                    timestamp: new Date(Date.now() - 7100000),
                },
                {
                    sender_id: user?.id === 'demo-user' ? 'other-user' : 'demo-user',
                    sender_name: selectedConversation.name,
                    content: selectedConversation.last_message,
                    timestamp: selectedConversation.timestamp,
                }
            ]);
        }
    };

    const connectWebSocket = (requestId) => {
        if (wsRef.current) {
            wsRef.current.disconnect();
        }

        const token = localStorage.getItem('token');
        wsRef.current = new WebSocketService();
        wsRef.current.connect(requestId, token);

        wsRef.current.onMessage((data) => {
            setMessages(prev => [...prev, data]);
        });
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !selectedConversation) return;

        const messageData = {
            sender_id: user?.id || 'demo-user',
            sender_name: user?.name || 'You',
            content: newMessage.trim(),
            timestamp: new Date(),
        };

        try {
            // Optimistically add message
            setMessages(prev => [...prev, messageData]);

            // Send via WebSocket
            if (wsRef.current) {
                wsRef.current.send(messageData);
            }

            setNewMessage('');
        } catch (error) {
            console.error('Error sending message:', error);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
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
                    <MessageCircle className="text-primary" />
                    Messages
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
                    {/* Conversations List */}
                    <div className="lg:col-span-1">
                        <GlassCard className="h-full">
                            <h2 className="text-xl font-bold mb-4">Conversations</h2>

                            <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-350px)]">
                                {loading ? (
                                    <div className="text-center py-8">
                                        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                                        <p className="text-slate-400 text-sm">Loading...</p>
                                    </div>
                                ) : conversations.length === 0 ? (
                                    <p className="text-slate-400 text-sm text-center py-8">
                                        No conversations yet<br />
                                        <span className="text-xs">Send an exchange request to start chatting</span>
                                    </p>
                                ) : (
                                    conversations.map((conv) => (
                                        <div
                                            key={conv.request_id}
                                            onClick={() => setSelectedConversation(conv)}
                                            className={`p-3 rounded-xl cursor-pointer transition-all ${selectedConversation?.request_id === conv.request_id
                                                ? 'bg-primary/20 border-2 border-primary'
                                                : 'bg-glass/30 hover:bg-glass/50'
                                                }`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <User size={16} className="text-primary flex-shrink-0" />
                                                        <h3 className="font-bold truncate">{conv.name}</h3>
                                                        {conv.unread > 0 && (
                                                            <span className="bg-accent text-white text-xs px-2 py-0.5 rounded-full">
                                                                {conv.unread}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-slate-400 truncate">
                                                        {conv.last_message}
                                                    </p>
                                                </div>
                                                <span className="text-xs text-slate-500 ml-2">
                                                    {formatTime(conv.timestamp)}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </GlassCard>
                    </div>

                    {/* Chat Area */}
                    <div className="lg:col-span-2">
                        <GlassCard className="h-full flex flex-col">
                            {selectedConversation ? (
                                <>
                                    {/* Chat Header */}
                                    <div className="border-b border-white/10 pb-3 mb-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center text-lg font-bold">
                                                {selectedConversation.name[0]}
                                            </div>
                                            <div>
                                                <h2 className="font-bold">{selectedConversation.name}</h2>
                                                <p className="text-xs text-slate-400">Online</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Messages */}
                                    <div className="flex-1 overflow-y-auto mb-4 space-y-3">
                                        {messages.map((msg, idx) => {
                                            const isMe = msg.sender_id === user?.id || msg.sender_id === 'me';

                                            return (
                                                <div
                                                    key={idx}
                                                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    <div
                                                        className={`max-w-[70%] px-4 py-2 rounded-2xl ${isMe
                                                            ? 'bg-primary text-white rounded-br-sm'
                                                            : 'bg-glass/30 rounded-bl-sm'
                                                            }`}
                                                    >
                                                        {!isMe && (
                                                            <p className="text-xs text-slate-400 mb-1">
                                                                {msg.sender_name}
                                                            </p>
                                                        )}
                                                        <p className="text-sm">{msg.content}</p>
                                                        <p className={`text-xs mt-1 ${isMe ? 'text-white/70' : 'text-slate-500'}`}>
                                                            {formatTime(msg.timestamp)}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    {/* Input Area */}
                                    <div className="flex gap-2">
                                        <textarea
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            placeholder="Type a message..."
                                            rows={1}
                                            className="flex-1 px-4 py-3 bg-glass/30 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                                        />
                                        <NeonButton
                                            onClick={sendMessage}
                                            variant="primary"
                                            className="px-6"
                                            disabled={!newMessage.trim()}
                                        >
                                            <Send size={20} />
                                        </NeonButton>
                                    </div>
                                </>
                            ) : (
                                <div className="flex-1 flex items-center justify-center">
                                    <div className="text-center text-slate-400">
                                        <MessageCircle size={64} className="mx-auto mb-4 opacity-50" />
                                        <p>Select a conversation to start chatting</p>
                                    </div>
                                </div>
                            )}
                        </GlassCard>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Messages;
