import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    PaperAirplaneIcon,
    ClockIcon,
    PlusIcon,
    TrashIcon,
    ChatBubbleBottomCenterTextIcon,
    PhotoIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Typewriter from '../components/common/Typewriter';
import MovieCard from '../components/movies/MovieCard';

const Chat = () => {
    const { user } = useAuth();
    const { language } = useLanguage();

    const labels = {
        en: {
            welcome: "Welcome to CINE.AI! I'm your cinematic assistant. How can I help you today?",
            newChatPrompt: "To start, tell me what kind of movies you prefer today?",
            loginRequired: "Please log in first to chat.",
            errorMessage: "Sorry, a technical error occurred.",
            deleteConfirm: "Do you want to delete this conversation?",
            chatHistory: "Chat History",
            noHistory: "No chat history.",
            smartAssistant: "Smart Cinema Assistant",
            poweredBy: "Powered by CINE.AI",
            placeholder: "Ask me about any movie, or request a recommendation based on your mood...",
            visionNote: "CineAI Vision: Analyze posters & scenes with AI",
            smartRecommendation: "Smart Recommendation from CINE.AI",
            cinephileElite: "Cinephile Elite",
            edits: "Edits"
        },
        ar: {
            welcome: "أهلاً بك في CINE.AI! أنا مساعدك السينمائي. كيف أساعدك اليوم؟",
            newChatPrompt: "للبدء، أخبرني ما هو نوع الأفلام الذي تفضله اليوم؟",
            loginRequired: "يرجى تسجيل الدخول أولاً لتتمكن من الدردشة.",
            errorMessage: "عذراً، حدث خطأ فني.",
            deleteConfirm: "هل تريد مسح هذه المحادثة؟",
            chatHistory: "سجل المحادثات",
            noHistory: "لا يوجد سجل محادثات.",
            smartAssistant: "مساعد السينما الذكي",
            poweredBy: "مدعوم بـ CINE.AI",
            placeholder: "اسألني عن أي فيلم، أو اطلب ترشيحاً حسب مودك...",
            visionNote: "CineAI Vision: Analyze posters & scenes with AI",
            smartRecommendation: "ترشيح ذكي من CINE.AI",
            cinephileElite: "Cinephile Elite",
            edits: "Edits"
        }
    };
    const t = labels[language];

    const [conversations, setConversations] = useState([]);
    const [currentConvId, setCurrentConvId] = useState(null);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: t.welcome }
    ]);
    const [input, setInput] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (user) {
            fetchConversations();
        }
    }, [user]);

    const fetchConversations = async () => {
        try {
            const res = await api.get('/chat/conversations');
            setConversations(res.data);
        } catch (err) {
            console.error("Failed to fetch conversations");
        }
    };

    const loadConversation = async (id) => {
        setLoading(true);
        setCurrentConvId(id);
        try {
            const res = await api.get(`/chat/history/${id}`);
            if (res.data.length > 0) {
                setMessages(res.data.map(m => ({
                    role: m.role,
                    content: m.content,
                    timestamp: m.timestamp,
                    image: m.image_url // Assume we might store this in future
                })));
            }
        } catch (err) {
            console.error("Failed to load chat history");
        } finally {
            setLoading(false);
        }
    };

    const handleNewChat = () => {
        setCurrentConvId(null);
        setMessages([{ role: 'assistant', content: t.newChatPrompt }]);
    };

    const deleteConversation = async (e, id) => {
        e.stopPropagation();
        if (window.confirm(t.deleteConfirm)) {
            try {
                await api.delete(`/chat/conversation/${id}`);
                setConversations(prev => prev.filter(c => c.id !== id));
                if (currentConvId === id) handleNewChat();
            } catch (err) {
                console.error("Failed to delete conversation");
            }
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const clearImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if ((!input.trim() && !selectedImage) || loading) return;

        if (!user) {
            setMessages(prev => [...prev, { role: 'assistant', content: t.loginRequired }]);
            return;
        }

        const userMsg = input;
        const currentImage = imagePreview;

        setInput('');
        clearImage();

        setMessages(prev => [...prev, { role: 'user', content: userMsg, image: currentImage }]);
        setLoading(true);

        try {
            const res = await api.post('/chat/', {
                message: userMsg || "Analyze this image",
                conversation_id: currentConvId,
                image_url: currentImage // Send base64
            });

            setMessages(prev => [...prev, {
                role: 'assistant',
                content: res.data.response,
                moviePreview: res.data.movie_preview
            }]);

            if (!currentConvId) {
                setCurrentConvId(res.data.conversation_id);
            }
            fetchConversations();
        } catch (err) {
            setMessages(prev => [...prev, { role: 'assistant', content: t.errorMessage }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto h-[calc(100vh-160px)] flex gap-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            {/* Sidebar */}
            <div className="w-80 bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden flex flex-col hidden lg:flex">
                <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ClockIcon className="h-5 w-5 text-indigo-400" />
                        <h4 className="font-bold text-white">{t.chatHistory}</h4>
                    </div>
                    <button onClick={handleNewChat} className="p-2 hover:bg-white/10 rounded-xl text-indigo-400 transition-colors">
                        <PlusIcon className="h-5 w-5" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
                    {conversations.length === 0 ? (
                        <div className="text-center py-20 text-gray-500 text-sm">{t.noHistory}</div>
                    ) : (
                        conversations.map((c) => (
                            <div
                                key={c.id}
                                onClick={() => loadConversation(c.id)}
                                className={`w-full text-right p-4 rounded-2xl transition-all cursor-pointer group flex items-center justify-between ${currentConvId === c.id ? 'bg-indigo-600 border border-indigo-500 shadow-lg shadow-indigo-500/20' : 'hover:bg-white/5 border border-transparent'}`}
                            >
                                <div className="flex-1 min-w-0 pr-3">
                                    <p className={`text-sm truncate font-bold ${currentConvId === c.id ? 'text-white' : 'text-gray-300'}`}>{c.title}</p>
                                    <p className={`text-[10px] mt-1 font-black ${currentConvId === c.id ? 'text-indigo-200' : 'text-gray-500'}`}>
                                        {new Date(c.updated_at).toLocaleDateString('ar-EG')}
                                    </p>
                                </div>
                                <button
                                    onClick={(e) => deleteConversation(e, c.id)}
                                    className={`opacity-0 group-hover:opacity-100 p-1 transition-all ${currentConvId === c.id ? 'text-white/60 hover:text-white' : 'hover:text-red-500'}`}
                                >
                                    <TrashIcon className="h-4 w-4" />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden flex flex-col shadow-2xl">
                {/* Header */}
                <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-700 p-6 flex justify-between items-center shadow-lg relative h-20">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                    <div className="flex items-center gap-4 relative z-10">
                        <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20">
                            <ChatBubbleBottomCenterTextIcon className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-white font-black text-xl tracking-tight leading-none">{t.smartAssistant}</span>
                            <span className="text-[10px] text-indigo-200 font-bold uppercase tracking-widest mt-1">{t.poweredBy}</span>
                        </div>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-10 scrollbar-hide">
                    {messages.map((msg, idx) => (
                        <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-start' : 'items-end'} gap-4`}>
                            <div className={`max-w-[80%] rounded-[2.5rem] px-8 py-5 text-sm md:text-base leading-relaxed shadow-xl ${msg.role === 'user'
                                ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-tl-none border border-white/10'
                                : 'bg-gray-800/80 text-gray-200 border border-white/5 rounded-tr-none font-medium'
                                }`}>
                                {msg.image && (
                                    <div className="mb-3 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                                        <img src={msg.image} alt="Sent" className="max-w-full max-h-[300px] object-cover" />
                                    </div>
                                )}
                                {(msg.role === 'assistant' || msg.role === 'system') && idx === messages.length - 1 && loading ? (
                                    <div className="flex space-x-2 space-x-reverse py-2">
                                        <div className="h-2.5 w-2.5 bg-indigo-500 rounded-full animate-bounce"></div>
                                        <div className="h-2.5 w-2.5 bg-purple-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                        <div className="h-2.5 w-2.5 bg-pink-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                    </div>
                                ) : (
                                    msg.role === 'assistant' && idx === messages.length - 1 ? (
                                        <Typewriter text={msg.content} speed={10} />
                                    ) : (
                                        msg.content
                                    )
                                )}
                            </div>

                            {msg.moviePreview && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9, y: 15 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    className="w-full max-w-[280px] mt-4 mr-0 ml-auto bg-white/5 p-4 rounded-3xl border border-white/10"
                                >
                                    <div className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-3 px-2">{t.smartRecommendation}</div>
                                    <MovieCard movie={msg.moviePreview} />
                                </motion.div>
                            )}
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-6 md:p-8 bg-black/20 border-t border-white/5">
                    <AnimatePresence>
                        {imagePreview && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="mb-4 relative w-32 h-32"
                            >
                                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-2xl border-2 border-indigo-500 shadow-xl" />
                                <button
                                    onClick={clearImage}
                                    className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors"
                                >
                                    <XMarkIcon className="h-4 w-4" />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleSend} className="relative max-w-4xl mx-auto flex gap-4 items-center">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                className="w-full bg-gray-800/50 border border-white/10 rounded-[2rem] px-8 py-5 pr-14 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-inner text-white placeholder:text-gray-500"
                                placeholder={t.placeholder}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                            />
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-400 transition-colors"
                            >
                                <PhotoIcon className="h-7 w-7" />
                            </button>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleImageSelect}
                                className="hidden"
                                accept="image/*"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading || (!input.trim() && !selectedImage)}
                            className={`p-5 rounded-[1.8rem] shadow-2xl transition-all ${loading || (!input.trim() && !selectedImage) ? 'bg-gray-700 cursor-not-allowed text-gray-500' : 'bg-gradient-to-br from-indigo-600 to-purple-600 hover:scale-105 active:scale-95 text-white shadow-indigo-500/20'}`}
                        >
                            <PaperAirplaneIcon className="h-7 w-7 transform rotate-180" />
                        </button>
                    </form>
                    <p className="text-[10px] text-gray-500 text-center mt-4 uppercase tracking-[0.2em] font-bold">{t.visionNote}</p>
                </div>
            </div>
        </div>
    );
};

export default Chat;
