import { useState, useEffect } from 'react';
import api from '../api/axios';
import MovieCard from '../components/movies/MovieCard';
import { BookmarkIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';

const Watchlist = () => {
    const [watchlist, setWatchlist] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchWatchlist = async () => {
        try {
            const res = await api.get('/users/watchlist');
            setWatchlist(res.data);
        } catch (err) {
            console.error("Failed to fetch watchlist", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWatchlist();
    }, []);

    const handleRemove = async (title) => {
        try {
            await api.delete(`/users/watchlist/${encodeURIComponent(title)}`);
            setWatchlist(prev => prev.filter(m => m.Title !== title));
            toast.success("Removed from watchlist");
        } catch (err) {
            toast.error("Failed to remove");
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-7xl mx-auto px-4 py-8 space-y-8"
        >
            <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-600/10 rounded-2xl">
                    <BookmarkIcon className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                    <h1 className="text-3xl font-bold">My Watchlist</h1>
                    <p className="text-gray-500">Movies you plan to watch later</p>
                </div>
            </div>

            {watchlist.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                    {watchlist.map((movie, idx) => (
                        <MovieCard key={idx} movie={movie} onRemove={handleRemove} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-gray-50 dark:bg-white/5 rounded-[3rem] border border-dashed border-gray-300 dark:border-white/10">
                    <BookmarkIcon className="h-16 w-16 mx-auto text-gray-300 dark:text-white/10 mb-4" />
                    <h2 className="text-xl font-semibold text-gray-500">Your watchlist is empty</h2>
                    <p className="text-gray-400 mt-2">Start adding movies you want to see!</p>
                </div>
            )}
        </motion.div>
    );
};

export default Watchlist;
