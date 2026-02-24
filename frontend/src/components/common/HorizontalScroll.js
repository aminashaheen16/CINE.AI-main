import { useRef } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import MovieCard from '../movies/MovieCard';
import { MovieCardSkeleton } from '../MovieSkeleton';

const HorizontalScroll = ({ title, items, subtitle, tabs, activeTab, onTabChange, loading }) => {
    const scrollRef = useRef(null);

    const scroll = (direction) => {
        const { current } = scrollRef;
        if (direction === 'left') {
            current.scrollBy({ left: -400, behavior: 'smooth' });
        } else {
            current.scrollBy({ left: 400, behavior: 'smooth' });
        }
    };

    if (!loading && (!items || items.length === 0)) return null;

    return (
        <section className="space-y-6 group">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                        <span className="w-1.5 h-8 bg-indigo-600 rounded-full"></span>
                        {title}
                        {subtitle && <span className="text-sm font-normal text-gray-500 ml-2">{subtitle}</span>}
                    </h2>
                </div>

                {tabs && (
                    <div className="flex bg-gray-100 dark:bg-white/5 p-1 rounded-full border border-gray-200 dark:border-white/10">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => onTabChange(tab.id)}
                                className={`px-6 py-1.5 rounded-full text-sm font-bold transition-all ${activeTab === tab.id
                                    ? 'bg-indigo-600 text-white shadow-lg'
                                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="relative">
                {/* Scroll Buttons */}
                <button
                    onClick={() => scroll('left')}
                    className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/90 dark:bg-gray-900/90 rounded-full shadow-xl border border-gray-200 dark:border-white/10 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block"
                >
                    <ChevronLeftIcon className="h-6 w-6" />
                </button>

                <div
                    ref={scrollRef}
                    className="flex overflow-x-auto gap-6 pb-6 px-1 no-scrollbar snap-x scroll-smooth"
                >
                    {loading ? (
                        Array(6).fill(0).map((_, i) => (
                            <div key={`skel-${i}`} className="min-w-[160px] md:min-w-[200px] snap-start">
                                <MovieCardSkeleton />
                            </div>
                        ))
                    ) : (
                        items.map((item, idx) => (
                            <div key={idx} className="min-w-[160px] md:min-w-[200px] snap-start">
                                <MovieCard movie={item} />
                            </div>
                        ))
                    )}
                </div>

                <button
                    onClick={() => scroll('right')}
                    className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/90 dark:bg-gray-900/90 rounded-full shadow-xl border border-gray-200 dark:border-white/10 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block"
                >
                    <ChevronRightIcon className="h-6 w-6" />
                </button>
            </div>
        </section>
    );
};

export default HorizontalScroll;
