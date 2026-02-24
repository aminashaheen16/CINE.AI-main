import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-hot-toast';
import {
    UserIcon,
    ShieldCheckIcon,
    TrashIcon,
    SunIcon,
    MoonIcon,
    BellIcon,
    SwatchIcon as PaletteIcon,
    PhotoIcon,
    CameraIcon
} from '@heroicons/react/24/outline';
import api from '../api/axios';
import { motion } from 'framer-motion';

const Settings = () => {
    const { user, setUser } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const [name, setName] = useState(user?.full_name || '');
    const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');

    useEffect(() => {
        if (user) {
            setName(user.full_name || '');
            setAvatarUrl(user.avatar_url || '');
        }
    }, [user]);

    const AVATARS = [
        "https://api.dicebear.com/7.x/avataaars/svg?seed=Amina",
        "https://api.dicebear.com/7.x/pixel-art/svg?seed=Felix",
        "https://api.dicebear.com/7.x/bottts/svg?seed=CineAI",
        "https://api.dicebear.com/7.x/adventurer/svg?seed=MovieFan",
        "https://api.dicebear.com/7.x/big-ears/svg?seed=Director"
    ];

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const res = await api.put('/users/me', {
                full_name: name,
                avatar_url: avatarUrl
            });
            setUser(res.data);
            toast.success("Profile updated successfully!");
        } catch (err) {
            toast.error("Failed to update profile.");
        }
    };

    const handleDeleteAccount = async () => {
        if (window.confirm("Are you sure you want to delete your account? This action is irreversible.")) {
            try {
                await api.delete('/users/me');
                toast.success("Account deleted.");
                window.location.href = '/';
            } catch (err) {
                toast.error("Failed to delete account.");
            }
        }
    };

    const handleAvatarSelect = async (url) => {
        setAvatarUrl(url);
        try {
            const res = await api.put('/users/me', {
                full_name: name,
                avatar_url: url
            });
            setUser(res.data);
            toast.success("Avatar updated!");
        } catch (err) {
            toast.error("Failed to save avatar choice.");
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await api.post('/users/avatar', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setAvatarUrl(res.data.avatar_url);
            setUser({ ...user, avatar_url: res.data.avatar_url });
            toast.success("Photo uploaded and saved!");
        } catch (err) {
            toast.error("Failed to upload photo.");
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto py-12 px-4"
        >
            <div className="flex flex-col md:flex-row gap-12">
                {/* Sidebar Navigation */}
                <div className="w-full md:w-64 space-y-2">
                    <h1 className="text-3xl font-bold mb-8 px-4">Settings</h1>
                    <nav className="space-y-1">
                        <button className="w-full flex items-center gap-3 px-4 py-3 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 rounded-xl font-medium">
                            <UserIcon className="h-5 w-5" /> Account
                        </button>
                        <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-all">
                            <BellIcon className="h-5 w-5" /> Notifications
                        </button>
                        <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 rounded-xl transition-all">
                            <ShieldCheckIcon className="h-5 w-5" /> Security
                        </button>
                    </nav>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 space-y-8">
                    {/* Appearance */}
                    <section className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-3xl p-8 shadow-sm">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="p-3 bg-blue-500/10 rounded-xl">
                                <PaletteIcon className="h-6 w-6 text-blue-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Appearance</h2>
                                <p className="text-sm text-gray-500">Customize your visual experience</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between p-5 bg-white dark:bg-gray-800/10 rounded-2xl border border-gray-100 dark:border-white/5">
                            <div className="flex items-center gap-3">
                                {isDarkMode ? <MoonIcon className="h-5 w-5 text-indigo-400" /> : <SunIcon className="h-5 w-5 text-yellow-500" />}
                                <span className="font-bold text-gray-700 dark:text-gray-200">{isDarkMode ? 'Dark Mode' : 'Light Mode'}</span>
                            </div>

                            <button
                                onClick={toggleTheme}
                                className={`relative w-14 h-7 rounded-full transition-all duration-300 ${isDarkMode ? 'bg-indigo-600' : 'bg-gray-300'}`}
                            >
                                <div className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 ${isDarkMode ? 'left-8' : 'left-1'}`} />
                            </button>
                        </div>
                    </section>

                    {/* Profile Section */}
                    <section className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-3xl p-8 shadow-sm">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="p-3 bg-indigo-500/10 rounded-xl">
                                <UserIcon className="h-6 w-6 text-indigo-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Profile Details</h2>
                                <p className="text-sm text-gray-500">Manage your profile & avatar</p>
                            </div>
                        </div>

                        <div className="mb-8 p-6 bg-white dark:bg-gray-800/20 rounded-2xl border border-gray-100 dark:border-white/5 flex flex-col items-center gap-6">
                            <div className="relative group">
                                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-indigo-500/20 shadow-xl bg-gray-100">
                                    {avatarUrl ? (
                                        <img src={avatarUrl} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-3xl font-black text-indigo-300">
                                            {name.charAt(0) || 'U'}
                                        </div>
                                    )}
                                </div>
                                <label className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                    <CameraIcon className="h-8 w-8 text-white" />
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleFileUpload}
                                    />
                                </label>
                            </div>

                            <div className="w-full">
                                <label className="block text-center text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Choose a preset avatar</label>
                                <div className="flex justify-center gap-4 flex-wrap">
                                    {AVATARS.map((url, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleAvatarSelect(url)}
                                            className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all hover:scale-110 active:scale-90 ${avatarUrl === url ? 'border-indigo-500 ring-4 ring-indigo-500/20' : 'border-transparent'}`}
                                        >
                                            <img src={url} alt={`Avatar ${idx}`} className="w-full h-full" />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="w-full">
                                <label className="block text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Or paste a custom image URL</label>
                                <input
                                    type="text"
                                    placeholder="https://example.com/photo.jpg"
                                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                    value={avatarUrl}
                                    onChange={(e) => setAvatarUrl(e.target.value)}
                                />
                            </div>
                        </div>

                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Display Name</label>
                                    <input
                                        type="text"
                                        className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none transition-all shadow-sm"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Email (Locked)</label>
                                    <input
                                        type="email"
                                        disabled
                                        className="w-full bg-gray-100 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-400 cursor-not-allowed"
                                        value={user?.email || ''}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button type="submit" className="px-10 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95">
                                    Update Profile
                                </button>
                            </div>
                        </form>
                    </section>

                    {/* Danger Zone */}
                    <section className="bg-red-500/5 border border-red-500/10 rounded-3xl p-8">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-red-500/10 rounded-xl">
                                <TrashIcon className="h-6 w-6 text-red-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-red-600">Danger Zone</h2>
                                <p className="text-sm text-red-500/70">Irreversible actions</p>
                            </div>
                        </div>
                        <button
                            onClick={handleDeleteAccount}
                            className="w-full md:w-auto bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-red-500/20 active:scale-95"
                        >
                            Delete My Account
                        </button>
                    </section>
                </div>
            </div>
        </motion.div>
    );
};

export default Settings;
