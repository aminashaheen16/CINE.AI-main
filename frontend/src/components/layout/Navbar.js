import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import {
    BellIcon,
    MagnifyingGlassIcon,
    SunIcon,
    MoonIcon
} from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const { language, toggleLanguage } = useLanguage();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef(null);
    const navigate = useNavigate();

    // Labels
    const labels = {
        en: { about: 'About', chat: 'AI Chat', login: 'Login', join: 'Join', explore: 'Explore Movies', favorites: 'Favorites', watchlist: 'Watchlist', ratings: 'My Ratings', profile: 'Edit Profile', settings: 'Account Settings', logout: 'Logout' },
        ar: { about: 'عن الموقع', chat: 'شات الذكاء الاصطناعي', login: 'دخول', join: 'اشتراك', explore: 'استكشف الأفلام', favorites: 'المفضلة', watchlist: 'قائمة المشاهدة', ratings: 'تقييماتي', profile: 'تعديل الملف', settings: 'إعدادات الحساب', logout: 'خروج' }
    };

    const t = labels[language];

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const userInitial = user?.full_name ? user.full_name.charAt(0).toUpperCase() : (user?.email ? user.email.charAt(0).toUpperCase() : 'U');

    return (
        <nav className="bg-[#032541] h-16 sticky top-0 z-[100] transition-all duration-300">
            <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
                {/* Left Side: Logo & Main Nav */}
                <div className="flex items-center gap-8">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="relative w-10 h-10 overflow-hidden rounded-xl shadow-2xl border border-white/10 group-hover:scale-110 transition-transform duration-300">
                            <img
                                src="/logo.png"
                                alt="CINE.AI Logo"
                                className="w-full h-full object-cover scale-150"
                            />
                        </div>
                        <span className="text-2xl font-black text-white tracking-tighter group-hover:text-[#01b4e4] transition-colors">CINE.AI</span>
                    </Link>

                    <div className="hidden md:flex items-center gap-6">
                        <Link to="/chat" className="px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg text-white font-black hover:scale-105 transition-all shadow-lg shadow-indigo-500/20">{t.chat}</Link>
                        <Link to="/about" className="text-white font-bold hover:text-[#01b4e4] transition-colors">{t.about}</Link>
                    </div>
                </div>

                {/* Right Side: Actions & Profile */}
                <div className="flex items-center gap-6">
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="text-white hover:text-[#01b4e4] transition-colors"
                        title="Toggle Theme"
                    >
                        {isDarkMode ? <SunIcon className="h-6 w-6" /> : <MoonIcon className="h-6 w-6" />}
                    </button>

                    <button
                        onClick={toggleLanguage}
                        className="w-10 h-8 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-[10px] font-black text-white hover:bg-white hover:text-[#032541] cursor-pointer transition-all shadow-xl uppercase"
                    >
                        {language === 'en' ? 'AR' : 'EN'}
                    </button>

                    <button className="relative text-white hover:text-[#01b4e4] transition-colors">
                        <BellIcon className="h-6 w-6" />
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 border-2 border-[#032541] rounded-full"></span>
                    </button>

                    {user ? (
                        <div className="relative" ref={menuRef}>
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-white font-bold text-sm hover:ring-2 hover:ring-white/50 transition-all cursor-pointer relative shadow-lg"
                            >
                                {user.avatar_url ? (
                                    <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white">
                                        {userInitial}
                                    </div>
                                )}
                            </button>

                            {/* Dropdown Menu */}
                            <AnimatePresence>
                                {isMenuOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute right-0 mt-3 w-56 bg-white dark:bg-[#032541] rounded-2xl shadow-2xl border border-gray-100 dark:border-white/10 overflow-hidden py-2 z-50"
                                    >
                                        <div className="px-4 py-3 border-b border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                                            <p className="text-sm font-black text-gray-900 dark:text-white truncate">{user.full_name || user.email.split('@')[0]}</p>
                                            <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-0.5">Premium Member</p>
                                        </div>

                                        <div className="py-2 border-b border-gray-100 dark:border-white/10">
                                            <Link to="/" className="dropdown-item">{t.explore}</Link>
                                            <Link to="/favorites" className="dropdown-item font-bold text-indigo-500">{t.favorites}</Link>
                                            <Link to="/watchlist" className="dropdown-item">{t.watchlist}</Link>
                                            <Link to="/ratings" className="dropdown-item">{t.ratings}</Link>
                                        </div>

                                        <div className="py-2 border-b border-gray-100 dark:border-white/10">
                                            <Link to="/settings" className="dropdown-item">{t.profile}</Link>
                                            <Link to="/settings" className="dropdown-item">{t.settings}</Link>
                                        </div>

                                        <div className="py-2">
                                            <button
                                                onClick={() => { logout(); setIsMenuOpen(false); navigate('/'); }}
                                                className="dropdown-item w-full text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10"
                                            >
                                                {t.logout}
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="text-white font-bold hover:text-[#01b4e4] transition-colors">{t.login}</Link>
                            <Link to="/signup" className="px-4 py-1.5 bg-[#01b4e4] text-[#032541] rounded-lg font-black hover:bg-white transition-all shadow-lg">{t.join}</Link>
                        </div>
                    )}

                    <button className="text-[#01b4e4] hover:text-white transition-colors">
                        <MagnifyingGlassIcon className="h-6 w-6" />
                    </button>
                </div>
            </div>

            <style>{`
                .dropdown-item {
                    display: block;
                    padding: 0.5rem 1rem;
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: #4b5563;
                    transition: all 0.2s;
                }
                .dark .dropdown-item {
                    color: #d1d5db;
                }
                .dropdown-item:hover {
                    background-color: #f3f4f6;
                    color: #032541;
                }
                .dark .dropdown-item:hover {
                    background-color: rgba(255, 255, 255, 0.05);
                    color: white;
                }
            `}</style>
        </nav>
    );
};

export default Navbar;
