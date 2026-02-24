import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ChatBubbleLeftRightIcon,
    XMarkIcon,
    PaperAirplaneIcon,
    ClockIcon,
    PlusIcon,
    TrashIcon
} from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Typewriter from '../common/Typewriter';
import MovieCard from '../movies/MovieCard';

const ChatWidget = () => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [conversations, setConversations] = useState([]);
    const [currentConvId, setCurrentConvId] = useState(null);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "أهلاً بك! أنا CineAI مساعدك السينمائي الذكي. كيف يمكنني مساعدتك اليوم؟" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (isOpen && user) {
            fetchConversations();
        }
    }, [isOpen, user]);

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
                    timestamp: m.timestamp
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
        setMessages([{ role: 'assistant', content: "Hello! I'm CineAI. Let's start a fresh chat!" }]);
    };

    const deleteConversation = async (e, id) => {
        e.stopPropagation();
        if (window.confirm("هل تريد مسح هذه المحادثة؟")) {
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

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        if (!user) {
            setMessages(prev => [...prev, { role: 'assistant', content: "يرجى تسجيل الدخول أولاً لتتمكن من الدردشة وحفظ سجل محادثاتك." }]);
            return;
        }

        const userMsg = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setLoading(true);

        try {
            const res = await api.post('/chat/', {
                message: userMsg,
                conversation_id: currentConvId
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
            setMessages(prev => [...prev, { role: 'assistant', content: "عذراً، حدث خطأ فني. حاول مرة أخرى لاحقاً." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[100]" dir="rtl">
            <AnimatePresence>
                {isOpen && (
                    <div className="flex items-end gap-4">
                        {/* History Sidebar */}
                        <AnimatePresence>
                            {showHistory && (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="mb-4 w-72 bg-gray-900/98 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl h-[600px] overflow-hidden flex flex-col"
                                >
                                    <div className="p-5 border-b border-white/10 bg-white/5 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <ClockIcon className="h-5 w-5 text-indigo-400" />
                                            <h4 className="font-bold text-sm text-white">محادثاتي</h4>
                                        </div>
                                        <button onClick={handleNewChat} className="p-1.5 hover:bg-white/10 rounded-lg text-indigo-400">
                                            <PlusIcon className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-hide">
                                        {!user ? (
                                            <div className="text-center py-20 text-gray-500 text-xs px-10">سجل الدخول لرؤية محادثاتك القديمة</div>
                                        ) : conversations.length === 0 ? (
                                            <div className="text-center py-20 text-gray-500 text-xs px-10">لا يوجد سجل محادثات بعد.</div>
                                        ) : (
                                            conversations.map((c) => (
                                                <div
                                                    key={c.id}
                                                    onClick={() => loadConversation(c.id)}
                                                    className={`w-full text-right p-4 rounded-2xl transition-all cursor-pointer group flex items-center justify-between ${currentConvId === c.id ? 'bg-indigo-600/20 border border-indigo-500/30' : 'hover:bg-white/5 border border-transparent'}`}
                                                >
                                                    <div className="flex-1 min-w-0 pr-3">
                                                        <p className={`text-xs truncate font-bold ${currentConvId === c.id ? 'text-indigo-400' : 'text-gray-300'}`}>{c.title}</p>
                                                        <p className="text-[10px] text-gray-600 mt-1 uppercase tracking-widest font-black">
                                                            {new Date(c.updated_at).toLocaleDateString('ar-EG')}
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={(e) => deleteConversation(e, c.id)}
                                                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
                                                    >
                                                        <TrashIcon className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Main Chat Box */}
                        <motion.div
                            initial={{ opacity: 0, y: 20, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.9 }}
                            className="mb-4 w-[380px] md:w-[450px] bg-gray-900/98 backdrop-blur-xl border border-white/10 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden h-[600px]"
                        >
                            {/* Header */}
                            <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-700 p-5 flex justify-between items-center shadow-lg relative overflow-hidden">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                                <h3 className="font-black flex items-center gap-3 text-white relative z-10 text-lg">
                                    <div className="flex items-center gap-2">
                                        <img src="/logo.png" alt="Logo" className="w-8 h-8 rounded-lg border border-white/20 shadow-lg" />
                                        <div className="flex flex-col">
                                            <span className="text-white text-sm font-black tracking-tight">مساعد CINE.AI</span>
                                            <span className="text-[8px] text-indigo-200 font-bold uppercase tracking-widest">بالذكاء الاصطناعي</span>
                                        </div>
                                    </div>
                                </h3>
                                <div className="flex items-center gap-2 relative z-10">
                                    <button
                                        onClick={() => setShowHistory(!showHistory)}
                                        className={`p-2 rounded-xl transition-all ${showHistory ? 'bg-white/30' : 'hover:bg-white/10'}`}
                                        title="سجل المحادثات"
                                    >
                                        <ClockIcon className="h-5 w-5 text-white" />
                                    </button>
                                    <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-all">
                                        <XMarkIcon className="h-5 w-5 text-white" />
                                    </button>
                                </div>
                            </div>

                            {/* Messages Area */}
                            <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide" dir="rtl">
                                {messages.map((msg, idx) => (
                                    <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-start' : 'items-end'} gap-3`}>
                                        <div className={`max-w-[85%] rounded-[2rem] px-6 py-4 text-[13px] leading-relaxed shadow-xl ${msg.role === 'user'
                                            ? 'bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-tl-none border border-white/10'
                                            : 'bg-gray-800/80 text-gray-200 border border-white/5 rounded-tr-none font-medium'
                                            }`}>
                                            {(msg.role === 'assistant' || msg.role === 'system') && idx === messages.length - 1 && loading ? (
                                                <div className="flex space-x-2 space-x-reverse py-1">
                                                    <div className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce"></div>
                                                    <div className="h-2 w-2 bg-purple-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                                    <div className="h-2 w-2 bg-pink-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                                </div>
                                            ) : (
                                                msg.role === 'assistant' && idx === messages.length - 1 ? (
                                                    <Typewriter text={msg.content} speed={15} />
                                                ) : (
                                                    msg.content
                                                )
                                            )}
                                        </div>

                                        {/* Movie Preview Extension */}
                                        {msg.moviePreview && (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                className="w-56 mt-1"
                                            >
                                                <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 mr-4">ترشيح ذكي</div>
                                                <MovieCard movie={msg.moviePreview} />
                                            </motion.div>
                                        )}
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Form */}
                            <form onSubmit={handleSend} className="p-5 bg-gray-900/40 backdrop-blur-xl border-t border-white/5 flex gap-3 items-center" dir="rtl">
                                <input
                                    type="text"
                                    className="flex-1 bg-gray-800/50 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder:text-gray-500 text-white transition-all shadow-inner"
                                    placeholder="بماذا تفكر؟ (مثلاً: أريد فيلم أكشن رائع)"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                />
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`p-4 rounded-2xl shadow-2xl transition-all ${loading ? 'bg-gray-700 cursor-not-allowed' : 'bg-gradient-to-br from-indigo-600 to-purple-600 hover:brightness-110 active:scale-90 text-white shadow-indigo-500/30'}`}
                                >
                                    <PaperAirplaneIcon className="h-6 w-6 transform rotate-180" />
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Float Button */}
            <motion.button
                whileHover={{ scale: 1.08, rotate: 2 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`p-5 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all flex items-center justify-center relative overflow-hidden group ${isOpen ? 'bg-white text-gray-900' : 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white'}`}
            >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                {isOpen ? <XMarkIcon className="h-8 w-8" /> : <ChatBubbleLeftRightIcon className="h-8 w-8" />}
                {!isOpen && (
                    <span className="absolute top-2 right-2 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-pink-500"></span>
                    </span>
                )}
            </motion.button>
        </div>
    );
};

export default ChatWidget;
