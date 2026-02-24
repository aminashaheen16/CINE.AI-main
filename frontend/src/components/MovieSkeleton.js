import React from 'react';

export const MovieSkeleton = ({ count = 6 }) => {
  return Array(count).fill(0).map((_, index) => (
    <div key={index} className="animate-pulse">
      <div className="bg-gray-200 dark:bg-gray-700 rounded-2xl overflow-hidden h-80 md:h-96 lg:h-[28rem] mb-4"></div>
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
    </div>
  ));
};

export const MovieCardSkeleton = () => (
  <div className="animate-pulse">
    <div className="bg-gray-200 dark:bg-gray-700 rounded-2xl overflow-hidden aspect-[2/3] mb-4"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
  </div>
);
