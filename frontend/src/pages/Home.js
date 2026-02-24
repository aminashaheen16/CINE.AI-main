import { useEffect, useState } from 'react';
import { useMovies } from '../hooks/useMovies';
import MovieCard from '../components/movies/MovieCard';
import {
    MagnifyingGlassIcon,
    PlayIcon,
    TrophyIcon,
    SparklesIcon,
    FilmIcon,
    CalendarIcon,
    StarIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import HorizontalScroll from '../components/common/HorizontalScroll';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

const Home = () => {
    const { language } = useLanguage();
    const { movies, loading, fetchMovies } = useMovies();

    const labels = {
        en: {
            heroTitle: "CINE.AI — Your Cinematic Soulmate",
            heroSub: "Experience the magic of cinema with AI-powered recommendations tailored just for you.",
            searchPlaceholder: "Search for a movie title...",
            allGenres: "All Genres",
            minYear: "Min Year",
            minRating: "Min Rating",
            getRecommendation: "Get Recommendation",
            trending: "Trending Now",
            popular: "Popular Picks",
            library: "Our Library",
            recent: "Recently Viewed",
            recentSub: "Resume where you left off",
            librarySub: "Hand-picked classics from your dataset",
            trendingSub: "Today",
            trendingWeek: "This Week",
            trailers: "Latest Trailers",
            free: "Free To Watch",
            leaderboard: "Community Leaderboard",
            leaderboardSub: "Spotlight on our top cinematic experts."
        },
        ar: {
            heroTitle: "CINE.AI — رفيقك السينمائي الذكي",
            heroSub: "اكتشف سحر السينما مع ترشيحات مدعومة بالذكاء الاصطناعي مصممة خصيصاً لك.",
            searchPlaceholder: "ابحث عن عنوان فيلم...",
            allGenres: "كل التصنيفات",
            minYear: "من سنة",
            minRating: "أقل تقييم",
            getRecommendation: "احصل على ترشيح",
            trending: "الأكثر تداولاً",
            popular: "اختيارات شائعة",
            library: "مكتبتنا",
            recent: "شوهد مؤخراً",
            recentSub: "استكمل ما بدأته",
            librarySub: "كلاسيكيات مختارة من قاعدة بياناتنا",
            trendingSub: "اليوم",
            trendingWeek: "هذا الأسبوع",
            trailers: "أحدث التريلرز",
            free: "متاح مجاناً",
            leaderboard: "قائمة المتصدرين",
            leaderboardSub: "تسليط الضوء على خبراء السينما لدينا."
        }
    };
    const t = labels[language];
    const [libMovies, setLibMovies] = useState([]);
    const [libLoading, setLibLoading] = useState(false);

    const [trending, setTrending] = useState([]);
    const [trendingTab, setTrendingTab] = useState('day');

    const [popular, setPopular] = useState([]);
    const [popularTab, setPopularTab] = useState('streaming');

    const [trailers, setTrailers] = useState([]);
    const [free, setFree] = useState([]);
    const [freeTab, setFreeTab] = useState('movie');

    const [leaderboard, setLeaderboard] = useState([]);
    const [recommended, setRecommended] = useState([]);

    const { user } = useAuth();
    const [query, setQuery] = useState('');
    const [genre, setGenre] = useState('');
    const [year, setYear] = useState('');
    const [rating, setRating] = useState('');

    useEffect(() => {
        loadAllData();
    }, [user]);

    const loadAllData = async () => {
        fetchLibraryMovies();
        fetchTrending('day');
        fetchPopular('streaming');
        fetchTrailers();
        fetchFree('movie');
        fetchLeaderboard();
        if (user) fetchRecommendations();
    };

    const fetchLibraryMovies = async () => {
        setLibLoading(true);
        try {
            // Priority 1: High Rated from our dataset
            // Since max rating in CSV is 7.5, we use 7.0 to show quality ones
            const res = await api.get('/movies/filter?limit=20&min_rating=7.0');
            setLibMovies(res.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLibLoading(false);
        }
    };

    const fetchTrending = async (window) => {
        try {
            const res = await api.get(`/tmdb/trending?window=${window}`);
            setTrending(res.data || []);
            setTrendingTab(window);
        } catch (err) { console.error(err); }
    };

    const fetchPopular = async (cat) => {
        try {
            const res = await api.get(`/tmdb/popular?category=${cat}`);
            setPopular(res.data || []);
            setPopularTab(cat);
        } catch (err) { console.error(err); }
    };

    const fetchTrailers = async () => {
        try {
            const res = await api.get('/tmdb/trailers');
            setTrailers(res.data || []);
        } catch (err) { console.error(err); }
    };

    const fetchFree = async (type) => {
        try {
            const res = await api.get(`/tmdb/free?type=${type}`);
            setFree(res.data || []);
            setFreeTab(type);
        } catch (err) { console.error(err); }
    };

    const fetchLeaderboard = async () => {
        try {
            const res = await api.get('/tmdb/leaderboard');
            setLeaderboard(res.data || []);
        } catch (err) { console.error(err); }
    };

    const fetchRecommendations = async () => {
        try {
            const res = await api.get('/recommendations/personalized');
            setRecommended(res.data || []);
        } catch (err) { console.error(err); }
    };

    const handleSearch = (e) => {
        if (e) e.preventDefault();
        fetchMovies({ query, genre, min_year: year, min_rating: rating, limit: 10 });
    };

    return (
        <div className="space-y-16 pb-20 -mt-8">
            {/* HERO SECTION */}
            <section className="relative min-h-[550px] flex items-center px-6 md:px-16 overflow-hidden bg-[#032541]">
                <div className="absolute inset-0 z-0">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#032541] via-[#032541]/70 to-transparent z-10"></div>
                    {trending[0]?.Backdrop && (
                        <img src={trending[0].Backdrop} alt="Hero" className="w-full h-full object-cover opacity-50 scale-105" />
                    )}
                </div>

                <div className="pt-20 pb-32 space-y-12">
                    <div className="space-y-6 max-w-4xl">
                        <motion.h1
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-6xl md:text-8xl font-black text-white leading-tight tracking-tighter"
                        >
                            {t.heroTitle}
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-xl md:text-2xl text-gray-400 font-medium max-w-2xl leading-relaxed"
                        >
                            {t.heroSub}
                        </motion.p>
                    </div>

                    <div className="space-y-6">
                        <form onSubmit={handleSearch} className="relative max-w-4xl group">
                            <input
                                type="text"
                                placeholder={t.searchPlaceholder}
                                className="w-full pl-8 pr-40 py-5 rounded-full bg-white text-gray-900 text-lg outline-none shadow-2xl focus:ring-4 focus:ring-indigo-500/30 transition-all font-medium"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                            <button type="submit" className="absolute right-1.5 top-1.5 bottom-1.5 px-10 bg-gradient-to-r from-[#01b4e4] to-[#90cea1] hover:brightness-110 text-[#032541] rounded-full font-black transition-all active:scale-95 shadow-lg">
                                {language === 'ar' ? 'بحث' : 'Search'}
                            </button>
                        </form>

                        {/* ADVANCED FILTERS BAR */}
                        <div className="flex flex-wrap items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-3xl border border-white/10 max-w-5xl">
                            <div className="flex items-center gap-2 flex-1 min-w-[150px]">
                                <FilmIcon className="h-5 w-5 text-[#01b4e4]" />
                                <select
                                    className="bg-transparent text-white text-sm font-bold w-full focus:outline-none"
                                    value={genre} onChange={(e) => setGenre(e.target.value)}
                                >
                                    <option value="" className="text-black">{t.allGenres}</option>
                                    {[
                                        'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi',
                                        'Romance', 'Thriller', 'Animation', 'Adventure',
                                        'Crime', 'Documentary', 'Family', 'Fantasy',
                                        'History', 'Music', 'Mystery', 'Sport', 'War', 'Western'
                                    ].sort().map(g => (
                                        <option key={g} value={g} className="text-black">{g}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="w-px h-6 bg-white/20 hidden md:block"></div>

                            <div className="flex items-center gap-2 flex-1 min-w-[150px]">
                                <CalendarIcon className="h-5 w-5 text-[#01b4e4]" />
                                <select
                                    className="bg-transparent text-white text-sm font-bold w-full focus:outline-none"
                                    value={year} onChange={(e) => setYear(e.target.value)}
                                >
                                    <option value="" className="text-black">{t.minYear}</option>
                                    {['2024', '2023', '2022', '2020', '2015', '2010', '2000', '1990', '1980'].map(y => (
                                        <option key={y} value={y} className="text-black">{y}+</option>
                                    ))}
                                </select>
                            </div>

                            <div className="w-px h-6 bg-white/20 hidden md:block"></div>

                            <div className="flex items-center gap-2 flex-1 min-w-[150px]">
                                <StarIcon className="h-5 w-5 text-[#01b4e4]" />
                                <select
                                    className="bg-transparent text-white text-sm font-bold w-full focus:outline-none"
                                    value={rating} onChange={(e) => setRating(e.target.value)}
                                >
                                    <option value="" className="text-black">{t.minRating}</option>
                                    {[9, 8, 7, 6, 5, 4].map(r => (
                                        <option key={r} value={r} className="text-black">{r}+ Stars</option>
                                    ))}
                                </select>
                            </div>

                            <button
                                onClick={handleSearch}
                                className="px-6 py-3 bg-white text-[#032541] rounded-2xl font-black text-xs hover:bg-[#01b4e4] hover:text-white transition-all shadow-xl flex items-center gap-2"
                            >
                                <SparklesIcon className="h-4 w-4" />
                                {t.getRecommendation}
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* SEARCH RESULTS */}
            <AnimatePresence>
                {(movies.length > 0 && (query || genre || year || rating)) && (
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="max-w-7xl mx-auto px-6 space-y-8"
                    >
                        <div className="flex items-center justify-between border-b border-gray-100 dark:border-white/5 pb-6">
                            <h2 className="text-3xl font-black flex items-center gap-3">
                                <SparklesIcon className="h-8 w-8 text-[#01b4e4]" />
                                Filtered Results
                            </h2>
                            <button
                                onClick={() => { setQuery(''); setGenre(''); setYear(''); setRating(''); fetchMovies({ limit: 0 }); }}
                                className="px-6 py-2 bg-gray-100 dark:bg-white/5 rounded-full text-sm font-bold hover:text-red-500 transition-all font-bold"
                            >
                                Reset Filters
                            </button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
                            {movies.map((m, idx) => <MovieCard key={idx} movie={m} />)}
                        </div>
                    </motion.section>
                )}
            </AnimatePresence>

            <div className="max-w-7xl mx-auto px-6 space-y-24">
                {/* 0. RECENTLY VIEWED */}
                {JSON.parse(localStorage.getItem('recentlyViewed') || '[]').length > 0 && (
                    <HorizontalScroll
                        title={t.recent}
                        subtitle={t.recentSub}
                        items={JSON.parse(localStorage.getItem('recentlyViewed') || '[]')}
                    />
                )}

                {/* 1. OUR LIBRARY PRIORITY */}
                <HorizontalScroll
                    title={t.library}
                    subtitle={t.librarySub}
                    items={libMovies}
                    loading={libLoading}
                />

                {/* 2. TRENDING */}
                <HorizontalScroll
                    title={t.trending}
                    items={trending}
                    tabs={[
                        { id: 'day', label: t.trendingSub },
                        { id: 'week', label: t.trendingWeek }
                    ]}
                    activeTab={trendingTab}
                    onTabChange={fetchTrending}
                />

                {/* 3. RECOMMENDED */}
                {user && recommended.length > 0 && (
                    <HorizontalScroll
                        title={language === 'ar' ? 'مقترح لك' : 'Recommended for You'}
                        subtitle={language === 'ar' ? 'بناءً على عادات مشاهدتك' : 'Based on your watching habits'}
                        items={recommended}
                    />
                )}

                {/* 4. TRAILERS */}
                {trailers.length > 0 && (
                    <section className="space-y-8">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-red-600 rounded-2xl">
                                <PlayIcon className="h-6 w-6 text-white" />
                            </div>
                            <h2 className="text-3xl font-black tracking-tight">{t.trailers}</h2>
                        </div>
                        <div className="flex gap-6 overflow-x-auto pb-6 no-scrollbar snap-x">
                            {trailers.map((t, idx) => (
                                <div key={idx} className="min-w-[320px] md:min-w-[450px] aspect-video relative rounded-3xl overflow-hidden shadow-2xl group cursor-pointer snap-start" onClick={() => window.open(`https://www.youtube.com/watch?v=${t.trailer_key}`, '_blank')}>
                                    <img src={t.backdrop} alt={t.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition-all">
                                        <div className="p-6 bg-white/20 backdrop-blur-xl rounded-full border border-white/40 scale-90 group-hover:scale-110 transition-all shadow-2xl">
                                            <PlayIcon className="h-10 w-10 text-white fill-white" />
                                        </div>
                                    </div>
                                    <div className="absolute bottom-0 inset-x-0 p-8 bg-gradient-to-t from-black via-black/40 to-transparent">
                                        <h3 className="text-white font-black text-2xl mb-1">{t.title}</h3>
                                        <p className="text-white/60 text-xs font-black uppercase tracking-[0.2em]">Live Trailer</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* 5. POPULAR */}
                <HorizontalScroll
                    title={t.popular}
                    items={popular}
                    tabs={[
                        { id: 'streaming', label: language === 'ar' ? 'بث مباشر' : 'Streaming' },
                        { id: 'on_tv', label: language === 'ar' ? 'على التلفاز' : 'On TV' },
                        { id: 'for_rent', label: language === 'ar' ? 'للإيجار' : 'For Rent' },
                        { id: 'in_theatres', label: language === 'ar' ? 'في السينما' : 'In Theatres' }
                    ]}
                    activeTab={popularTab}
                    onTabChange={fetchPopular}
                />

                {/* 6. FREE TO WATCH */}
                <HorizontalScroll
                    title={t.free}
                    items={free}
                    tabs={[
                        { id: 'movie', label: language === 'ar' ? 'أفلام' : 'Movies' },
                        { id: 'tv', label: language === 'ar' ? 'مسلسلات' : 'TV Shows' }
                    ]}
                    activeTab={freeTab}
                    onTabChange={fetchFree}
                />

                {/* LEADERBOARD */}
                <section className="bg-gray-50 dark:bg-[#032541]/40 border border-gray-200 dark:border-white/5 rounded-[3rem] p-12">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
                        <div className="space-y-2">
                            <h2 className="text-4xl font-black flex items-center gap-4">
                                <TrophyIcon className="h-10 w-10 text-yellow-500" />
                                {t.leaderboard}
                            </h2>
                            <p className="text-gray-500 text-lg font-medium">{t.leaderboardSub}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {leaderboard.map((player, idx) => (
                            <motion.div key={idx} whileHover={{ y: -5 }} className="flex items-center justify-between p-7 bg-white dark:bg-[#032541] rounded-[2rem] shadow-xl border border-gray-100 dark:border-white/5">
                                <div className="flex items-center gap-5">
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-xl ${idx === 0 ? 'bg-yellow-400 text-yellow-900' : idx === 1 ? 'bg-gray-300 text-gray-800' : idx === 2 ? 'bg-orange-400 text-orange-900' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                                        {idx + 1}
                                    </div>
                                    <img src={player.avatar} alt={player.name} className="h-16 w-16 rounded-full border-4 border-white dark:border-[#032541] shadow-lg" />
                                    <div>
                                        <div className="font-black text-xl">{player.name}</div>
                                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Cinephile Elite</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-black text-2xl text-[#01b4e4]">{player.edits.toLocaleString()}</div>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase">Edits</div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Home;
