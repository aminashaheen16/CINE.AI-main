import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { StarIcon, XMarkIcon } from '@heroicons/react/24/solid';

const MovieCard = ({ movie, onRemove }) => {
    // Use TMDB poster from backend if available, otherwise fallback to AI generation
    const posterUrl = movie.Image && movie.Image !== ""
        ? movie.Image
        : `https://image.pollinations.ai/prompt/${encodeURIComponent(movie.Title + " official high resolution cinematic movie poster " + movie.Genre + " film art")}.jpg?width=500&height=750&seed=${movie.Year}&nologo=true`;

    const handleRemove = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (onRemove) onRemove(movie.Title);
    };

    return (
        <motion.div
            whileHover={{ y: -10, scale: 1.02 }}
            className="bg-white/5 dark:bg-[#032541]/40 rounded-[2rem] overflow-hidden shadow-2xl border border-white/10 relative group transition-all duration-500 hover:shadow-indigo-500/20"
        >
            {onRemove && (
                <button
                    onClick={handleRemove}
                    className="absolute top-3 right-3 z-20 p-2 bg-red-600/80 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                    title="Remove"
                >
                    <XMarkIcon className="h-4 w-4" />
                </button>
            )}

            <Link to={`/movie/${encodeURIComponent(movie.Title)}`}>
                <div className="relative aspect-[2/3] overflow-hidden">
                    <img
                        src={posterUrl}
                        alt={movie.Title}
                        className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110"
                        loading="lazy"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='750'%3E%3Crect width='500' height='750' fill='%23032541'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='24' fill='%2301b4e4'%3ECINE.AI%3C/text%3E%3C/svg%3E`;
                        }}
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                        <p className="text-sm text-gray-300 line-clamp-3">{movie.Description}</p>
                    </div>
                </div>
                <div className="p-4">
                    <h3 className="font-bold text-lg truncate mb-1" title={movie.Title}>{movie.Title}</h3>
                    <div className="flex justify-between items-center text-sm text-gray-400">
                        <span>{movie.Year}</span>
                        <div className="flex items-center text-yellow-400">
                            <StarIcon className="h-4 w-4 mr-1" />
                            <span>{movie.Rating}</span>
                        </div>
                    </div>
                    <div className="mt-2 text-xs text-indigo-400 truncate">{movie.Genre}</div>
                </div>
            </Link>
        </motion.div>
    );
};

export default MovieCard;
