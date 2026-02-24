import React, { useState, useEffect } from 'react';
import { XMarkIcon, FunnelIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export const AdvancedSearch = ({ 
  genres = [], 
  onSearch, 
  initialFilters = {},
  isLoading = false 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState({
    query: '',
    genre: '',
    min_year: '',
    max_year: '',
    min_rating: 0,
    ...initialFilters
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Remove empty filters
    const activeFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, v]) => v !== '' && v !== 0)
    );
    onSearch(activeFilters);
  };

  const clearFilters = () => {
    const clearedFilters = {
      query: '',
      genre: '',
      min_year: '',
      max_year: '',
      min_rating: 0
    };
    setFilters(clearedFilters);
    onSearch({});
  };

  return (
    <div className="bg-gray-800 rounded-xl p-4 shadow-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            name="query"
            value={filters.query}
            onChange={handleInputChange}
            placeholder="Search for movies..."
            className="block w-full pl-10 pr-3 py-2 border border-gray-700 rounded-lg bg-gray-900 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Expandable Filters */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center text-sm text-blue-400 hover:text-blue-300"
          >
            <FunnelIcon className="h-4 w-4 mr-1" />
            {isExpanded ? 'Hide Filters' : 'Show Filters'}
          </button>

          {isExpanded && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-900 rounded-lg">
              {/* Genre Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Genre
                </label>
                <select
                  name="genre"
                  value={filters.genre}
                  onChange={handleInputChange}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md bg-gray-800 text-white"
                >
                  <option value="">All Genres</option>
                  {genres.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre.charAt(0).toUpperCase() + genre.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Year Range */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Min Year
                  </label>
                  <input
                    type="number"
                    name="min_year"
                    min="1900"
                    max="2025"
                    value={filters.min_year}
                    onChange={handleInputChange}
                    placeholder="Min year"
                    className="mt-1 block w-full px-3 py-2 border border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-gray-800 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Max Year
                  </label>
                  <input
                    type="number"
                    name="max_year"
                    min="1900"
                    max="2025"
                    value={filters.max_year}
                    onChange={handleInputChange}
                    placeholder="Max year"
                    className="mt-1 block w-full px-3 py-2 border border-gray-700 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-gray-800 text-white"
                  />
                </div>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Min Rating: {filters.min_rating}
                </label>
                <input
                  type="range"
                  name="min_rating"
                  min="0"
                  max="10"
                  step="0.5"
                  value={filters.min_rating}
                  onChange={handleInputChange}
                  className="mt-1 block w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-400">
                  <span>0</span>
                  <span>10</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-end space-x-2">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-4 py-2 border border-gray-600 text-sm font-medium rounded-md text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Clear
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Searching...' : 'Search'}
                </button>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};
