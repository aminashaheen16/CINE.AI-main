import { createContext, useState, useEffect, useContext } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api/axios';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const login = async (email, password) => {
        try {
            const response = await api.post('/auth/login', { email, password });
            const { access_token } = response.data;
            localStorage.setItem('token', access_token);

            // After login, fetch the full user profile
            const profileResponse = await api.get('/auth/me');
            setUser(profileResponse.data);

            toast.success('Welcome back!');
            return true;
        } catch (error) {
            console.error(error);
            toast.error('Invalid email or password');
            return false;
        }
    };

    const signup = async (email, password, fullName) => {
        try {
            await api.post('/auth/signup', { email, password, full_name: fullName });
            await login(email, password);
            return true;
        } catch (error) {
            console.error(error);
            toast.error('Signup failed. Email might be taken.');
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        toast.success('Logged out successfully');
    };

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    // Optionally verify token with backend or just decode
                    await api.get('/auth/me')
                        .then(res => setUser(res.data))
                        .catch(() => {
                            localStorage.removeItem('token');
                            setUser(null);
                        });
                } catch (e) {
                    localStorage.removeItem('token');
                }
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, login, signup, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
