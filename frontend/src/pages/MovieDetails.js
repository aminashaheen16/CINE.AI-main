import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { StarIcon, HeartIcon, ChatBubbleLeftRightIcon, BookmarkIcon } from '@heroicons/react/24/solid';
import { HeartIcon as HeartIconOutline, SparklesIcon } from '@heroicons/react/24/outline';
import Typewriter from '../components/common/Typewriter';
import MovieCard from '../components/movies/MovieCard';

const MovieDetails = () => {
    const { title } = useParams();
    const [movie, setMovie] = useState(null);
    const [aiDesc, setAiDesc] = useState('');
    const [loadingAi, setLoadingAi] = useState(false);
    const [similarMovies, setSimilarMovies] = useState([]);
    const [isFavorite, setIsFavorite] = useState(false);
    const [isInWatchlist, setIsInWatchlist] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMovie = async () => {
            try {
                const res = await api.get(`/movies/${encodeURIComponent(title)}`);
                setMovie(res.data);

                // Add to Recently Viewed
                saveToRecentlyViewed(res.data);

                // Fetch similar movies based on genre
                fetchSimilarMovies(res.data.Genre, res.data.Title);
                // Auto generate fun tagline with AI
                generateAiDescription(res.data.Title + " " + res.data.Genre);

                // Check status and update history if user logged in
                if (user) {
                    checkUserLists(res.data.Title);
                    api.post('/users/history', { movie_title: res.data.Title }).catch(() => { });
                }
            } catch (err) {
                console.error("Failed to fetch movie:", err);
                toast.error("Could not load movie details. Please try again.");
                // navigate('/'); // Optional: redirect back home instead of a dead 404
            }
        };
        fetchMovie();
    }, [title, navigate]);

    const saveToRecentlyViewed = (movieData) => {
        const history = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
        const filteredHistory = history.filter(m => m.Title !== movieData.Title);
        const newHistory = [movieData, ...filteredHistory].slice(0, 10);
        localStorage.setItem('recentlyViewed', JSON.stringify(newHistory));
    };

    const fetchSimilarMovies = async (genre, currentTitle) => {
        try {
            const res = await api.get('/movies/filter', { params: { genre } });
            // Filter out the current movie and take top 5
            const filtered = res.data
                .filter(m => m.Title !== currentTitle)
                .slice(0, 5);
            setSimilarMovies(filtered);
        } catch (err) {
            console.error("Failed to fetch similar movies");
        }
    };

    const generateAiDescription = async (context) => {
        setLoadingAi(true);
        setAiDesc(''); // Clear previous
        try {
            const res = await api.post('/chat/', {
                message: "Generate a short, catchy, fun tagline and 1-sentence analysis for this movie. Start with 'CineAI Insight: '",
                context: context
            });
            setAiDesc(res.data.response);
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingAi(false);
        }
    };

    const checkUserLists = async (movieTitle) => {
        try {
            const [favRes, watchRes] = await Promise.all([
                api.get('/users/favorites'),
                api.get('/users/watchlist')
            ]);
            setIsFavorite(favRes.data.some(m => m.Title === movieTitle));
            setIsInWatchlist(watchRes.data.some(m => m.Title === movieTitle));
        } catch (err) {
            console.error("Error checking user lists", err);
        }
    };

    const toggleFavorite = async () => {
        if (!user) {
            toast.error("Please login first");
            return;
        }
        try {
            if (isFavorite) {
                await api.delete(`/users/favorites/${encodeURIComponent(movie.Title)}`);
                setIsFavorite(false);
                toast.success("Removed from favorites");
            } else {
                await api.post('/users/favorites', { movie_title: movie.Title });
                setIsFavorite(true);
                toast.success("Added to favorites!");
            }
        } catch (err) {
            toast.error("Action failed");
        }
    };

    const toggleWatchlist = async () => {
        if (!user) {
            toast.error("Please login first");
            return;
        }
        try {
            if (isInWatchlist) {
                await api.delete(`/users/watchlist/${encodeURIComponent(movie.Title)}`);
                setIsInWatchlist(false);
                toast.success("Removed from watchlist");
            } else {
                await api.post('/users/watchlist', { movie_title: movie.Title });
                setIsInWatchlist(true);
                toast.success("Added to watchlist!");
            }
        } catch (err) {
            toast.error("Action failed");
        }
    };

    if (!movie) return <div className="text-center mt-20">Loading...</div>;

    const imageUrl = movie.Image || `https://image.pollinations.ai/prompt/${encodeURIComponent(movie.Title + " movie poster high quality cinematic " + movie.Genre)}?width=400&height=600&nologo=true`;

    return (
        <div className="max-w-7xl mx-auto space-y-16 py-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                {/* Poster */}
                <div className="md:col-span-1">
                    <div className="sticky top-24">
                        <img
                            src={imageUrl}
                            alt={movie.Title}
                            className="w-full rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10"
                        />
                    </div>
                </div>

                {/* Details */}
                <div className="md:col-span-2 space-y-8">
                    <div className="space-y-4">
                        <h1 className="text-5xl font-extrabold tracking-tight">{movie.Title}</h1>
                        <div className="flex flex-wrap items-center gap-4 text-gray-400">
                            <span className="px-3 py-1 bg-gray-800 rounded-full text-sm">{movie.Year}</span>
                            <span className="px-3 py-1 bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 rounded-full text-sm font-semibold">
                                {movie.Genre}
                            </span>
                            <div className="flex items-center text-yellow-400 bg-yellow-400/10 px-3 py-1 rounded-full border border-yellow-400/20">
                                <StarIcon className="h-4 w-4 mr-1" />
                                <span className="font-bold">{movie.Rating}</span>
                            </div>
                        </div>
                    </div>

                    {/* AI INSIGHT SECTION */}
                    {(loadingAi || aiDesc) && (
                        <div className="relative overflow-hidden p-6 bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/30 rounded-2xl shadow-xl backdrop-blur-sm">
                            <div className="flex items-center gap-3 mb-3 text-indigo-300 font-bold uppercase tracking-wider text-xs">
                                <ChatBubbleLeftRightIcon className="h-5 w-5 animate-pulse" />
                                CineAI Intelligent Analysis
                            </div>
                            <div className="text-lg italic text-gray-100 leading-relaxed min-h-[3rem]">
                                {aiDesc ? (
                                    <Typewriter text={aiDesc} speed={25} />
                                ) : (
                                    <span className="animate-pulse">Analyzing cinematic patterns...</span>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="space-y-4">
                        <h3 className="text-2xl font-bold flex items-center gap-2">
                            <span className="w-1.5 h-6 bg-indigo-500 rounded-full"></span>
                            Synopsis
                        </h3>
                        <p className="text-gray-300 text-lg leading-relaxed">{movie.Description}</p>
                    </div>

                    {movie.TrailerKey && (
                        <div className="space-y-4 pt-4">
                            <h3 className="text-2xl font-bold flex items-center gap-2">
                                <span className="w-1.5 h-6 bg-red-500 rounded-full"></span>
                                Official Trailer
                            </h3>
                            <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                                <iframe
                                    className="absolute top-0 left-0 w-full h-full"
                                    src={`https://www.youtube.com/embed/${movie.TrailerKey}`}
                                    title={`${movie.Title} Trailer`}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                ></iframe>
                            </div>
                        </div>
                    )}

                    <div className="pt-8 flex gap-4">
                        <button
                            onClick={toggleFavorite}
                            className={`${isFavorite ? 'bg-red-600 text-white' : 'bg-white text-black'} hover:opacity-90 px-8 py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95`}
                        >
                            <HeartIcon className={`h-5 w-5 ${isFavorite ? 'text-white' : 'text-red-500'}`} />
                            {isFavorite ? 'Favorited' : 'Add to Favorites'}
                        </button>
                        <button
                            onClick={toggleWatchlist}
                            className={`${isInWatchlist ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-white'} hover:opacity-90 px-8 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border border-white/10 shadow-lg hover:scale-105 active:scale-95`}
                        >
                            <BookmarkIcon className={`h-5 w-5 ${isInWatchlist ? 'text-white' : 'text-gray-400'}`} />
                            {isInWatchlist ? 'In Watchlist' : 'Watchlist'}
                        </button>
                    </div>
                </div>
            </div>

            {/* SIMILAR MOVIES SECTION */}
            {similarMovies.length > 0 && (
                <section className="mt-24 space-y-12">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-500/20">
                            <SparklesIcon className="h-6 w-6 text-white" />
                        </div>
                        <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Like This</h2>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
                        {similarMovies.slice(0, 10).map((m, idx) => (
                            <MovieCard key={idx} movie={m} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};

export default MovieDetails;
