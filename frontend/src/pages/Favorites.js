import { useState, useEffect } from 'react';
import api from '../api/axios';
import MovieCard from '../components/movies/MovieCard';
import { toast } from 'react-hot-toast';

const Favorites = () => {
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFavorites = async () => {
        try {
            const res = await api.get('/users/favorites');
            setFavorites(res.data);
        } catch (err) {
            console.error("Failed to fetch favorites", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFavorites();
    }, []);

    const handleRemove = async (title) => {
        try {
            await api.delete(`/users/favorites/${encodeURIComponent(title)}`);
            setFavorites(prev => prev.filter(m => m.Title !== title));
            toast.success("Removed from favorites");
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
        <div className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="text-4xl font-black mb-8">My Favorites</h1>
            {favorites.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
                    {favorites.map((movie, idx) => (
                        <MovieCard key={idx} movie={movie} onRemove={handleRemove} />
                    ))}
                </div>
            ) : (
                <div className="text-center text-gray-400 py-20 bg-gray-900/40 rounded-[3rem] border border-dashed border-white/10">
                    <p className="text-xl">No favorites yet. Go explore!</p>
                </div>
            )}
        </div>
    );
};

export default Favorites;
