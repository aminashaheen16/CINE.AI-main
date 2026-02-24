import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HomeIcon, 
  UserIcon, 
  SunIcon, 
  MoonIcon, 
  HeartIcon, 
  ChatBubbleLeftRightIcon, 
  InformationCircleIcon, 
  ArrowLeftOnRectangleIcon,
  XMarkIcon,
  Bars3Icon
} from '@heroicons/react/24/outline';

const Dashboard = ({ isOpen, onClose, onThemeChange, isDarkMode }) => {
  const [activeTab, setActiveTab] = useState('home');

  const menuItems = [
    { id: 'home', icon: HomeIcon, label: 'الرئيسية' },
    { id: 'profile', icon: UserIcon, label: 'الملف الشخصي' },
    { id: 'favorites', icon: HeartIcon, label: 'المفضلة' },
    { id: 'chat', icon: ChatBubbleLeftRightIcon, label: 'المحادثة' },
    { id: 'about', icon: InformationCircleIcon, label: 'حول التطبيق' },
    { 
      id: 'theme', 
      icon: isDarkMode ? SunIcon : MoonIcon, 
      label: isDarkMode ? 'الوضع النهاري' : 'الوضع الليلي',
      action: onThemeChange
    },
    { 
      id: 'logout', 
      icon: ArrowLeftOnRectangleIcon, 
      label: 'تسجيل الخروج',
      action: () => {
        // Add logout logic here
        console.log('User logged out');
      }
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />
          
          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 w-72 bg-gradient-to-b from-gray-800 to-gray-900 text-white z-50 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                لوحة التحكم
              </h2>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-700 transition-colors"
                aria-label="إغلاق القائمة"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* User Profile */}
            <div className="p-6 flex items-center space-x-4 border-b border-gray-700">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl">
                م
              </div>
              <div>
                <h3 className="font-medium">مستخدم</h3>
                <p className="text-sm text-gray-400">عضو مميز</p>
              </div>
            </div>

            {/* Menu Items */}
            <nav className="p-4">
              <ul className="space-y-2">
                {menuItems.map((item) => (
                  <motion.li
                    key={item.id}
                    whileHover={{ x: -5 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <button
                      onClick={() => {
                        if (item.action) item.action();
                        if (item.id !== 'theme' && item.id !== 'logout') {
                          setActiveTab(item.id);
                        }
                      }}
                      className={`w-full flex items-center space-x-3 space-x-reverse px-4 py-3 rounded-lg transition-colors ${
                        activeTab === item.id 
                          ? 'bg-blue-600/20 text-blue-400' 
                          : 'text-gray-300 hover:bg-gray-700/50'
                      }`}
                    >
                      <item.icon className="w-6 h-6" />
                      <span>{item.label}</span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </nav>

            {/* Footer */}
            <div className="absolute bottom-0 left-0 right-0 p-4 text-center text-sm text-gray-500 border-t border-gray-700">
              <p>الإصدار 1.0.0</p>
              <p>© {new Date().getFullYear()} CINE.AI</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Dashboard;
