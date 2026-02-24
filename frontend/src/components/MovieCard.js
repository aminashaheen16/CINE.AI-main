import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StarIcon, ArrowPathIcon, SparklesIcon } from '@heroicons/react/24/solid';
import { aiService } from '../services/aiService';

export const MovieCard = ({ movie, index }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentDescription, setCurrentDescription] = useState(movie.Description);
  const [tagline, setTagline] = useState('');
  const [showOriginal, setShowOriginal] = useState(true);

  // Load AI-generated content on hover
  useEffect(() => {
    let isMounted = true;

    const loadAIContent = async () => {
      if (isHovered && !tagline) {
        setIsLoading(true);
        try {
          // Generate tagline if not exists
          const newTagline = await aiService.generateTagline(movie);
          if (isMounted) setTagline(newTagline);

          // Preload AI description but don't show it yet
          const newDescription = await aiService.generateMovieDescription(movie);
          if (isMounted) {
            setCurrentDescription(prev => ({
              original: prev,
              ai: newDescription
            }));
          }
        } catch (error) {
          console.error('Error loading AI content:', error);
        } finally {
          if (isMounted) setIsLoading(false);
        }
      }
    };

    loadAIContent();
    return () => { isMounted = false; };
  }, [isHovered, movie, tagline]);

  const toggleDescription = () => {
    setShowOriginal(prev => !prev);
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -5, scale: 1.02 }}
      onHoverStart={() => setIsHovered(true)}
      className="group relative bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300"
    >
      {/* Movie Poster */}
      <div className="relative aspect-[2/3] overflow-hidden">
        <img
          src={movie.image_url || `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='450'%3E%3Crect width='300' height='450' fill='%23032541'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='18' fill='%2301b4e4'%3E${encodeURIComponent(movie.Title)}%3C/text%3E%3C/svg%3E`}
          alt={movie.Title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='450'%3E%3Crect width='300' height='450' fill='%23032541'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='18' fill='%2301b4e4'%3ECINE.AI%3C/text%3E%3C/svg%3E`;
          }}
        />

        {/* Rating Badge */}
        <div className="absolute top-3 left-3 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full flex items-center text-sm font-bold">
          <StarIcon className="w-4 h-4 mr-1" />
          {movie.Rating?.toFixed(1) || 'N/A'}
        </div>

        {/* Year Badge */}
        <div className="absolute top-3 right-3 bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-medium">
          {movie.Year || 'N/A'}
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
          <h3 className="text-white font-bold text-lg mb-1 line-clamp-2">{movie.Title}</h3>
          <p className="text-gray-300 text-sm line-clamp-2">{movie.Genre}</p>
        </div>
      </div>

      {/* Movie Info */}
      <div className="p-4">
        <div className="flex justify-between items-start">
          <h3 className="font-bold text-gray-900 dark:text-white line-clamp-1">{movie.Title}</h3>
          <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap ml-2">
            {movie.Year}
          </span>
        </div>

        {/* Tagline */}
        {tagline && (
          <AnimatePresence>
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="text-xs text-blue-400 dark:text-blue-300 italic mt-1 line-clamp-2"
            >
              {tagline}
            </motion.p>
          </AnimatePresence>
        )}

        <div className="flex items-center mt-2">
          <div className="flex items-center text-yellow-400">
            <StarIcon className="w-4 h-4" />
            <span className="ml-1 text-sm text-gray-700 dark:text-gray-300">
              {movie.Rating ? movie.Rating.toFixed(1) : 'N/A'}
            </span>
          </div>
          <span className="mx-2 text-gray-300 dark:text-gray-600">•</span>
          <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">{movie.Genre}</span>
        </div>

        {/* Description with AI Toggle */}
        <div className="mt-2 relative">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {showOriginal ? 'الوصف الأصلي' : 'وصف ذكي'}
            </span>
            <button
              onClick={toggleDescription}
              disabled={isLoading || !currentDescription?.ai}
              className="text-xs flex items-center text-blue-500 hover:text-blue-400 disabled:opacity-50"
              title="تبديل الوصف"
            >
              {isLoading ? (
                <>
                  <ArrowPathIcon className="w-3 h-3 mr-1 animate-spin" />
                  جاري التحميل...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-3 h-3 mr-1" />
                  {showOriginal ? 'عرض الوصف الذكي' : 'عرض الوصف الأصلي'}
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-3">
            {showOriginal
              ? currentDescription?.original || movie.Description
              : currentDescription?.ai || movie.Description}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export const EmptyState = ({ message = "No movies found", subMessage = "Try adjusting your search filters" }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="col-span-full text-center py-12"
  >
    <div className="w-24 h-24 mx-auto mb-4 text-gray-300 dark:text-gray-600">
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">{message}</h3>
    <p className="text-gray-500 dark:text-gray-400">{subMessage}</p>
  </motion.div>
);
