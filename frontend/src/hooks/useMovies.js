import { useState, useCallback } from 'react';
import api from '../api/axios';

export const useMovies = () => {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchMovies = useCallback(async (params = {}) => {
        setLoading(true);
        try {
            let endpoint = '/movies/';
            const queryParams = new URLSearchParams();

            if (params.limit) queryParams.append('limit', params.limit);
            if (params.skip) queryParams.append('skip', params.skip);

            if (params.query || params.genre || params.min_year || params.min_rating) {
                endpoint = '/movies/filter';
                if (params.query) queryParams.append('query', params.query);
                if (params.genre) queryParams.append('genre', params.genre);
                if (params.min_year) queryParams.append('min_year', params.min_year);
                if (params.min_rating) queryParams.append('min_rating', params.min_rating);
            }

            const queryString = queryParams.toString();
            const response = await api.get(`${endpoint}${queryString ? `?${queryString}` : ''}`);
            setMovies(response.data);

            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    return { movies, loading, error, fetchMovies };
};
