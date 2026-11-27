import React from 'react';

export const CardSkeleton: React.FC = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm animate-pulse">
    <div className="flex justify-between items-start mb-4">
      <div className="space-y-2 w-3/4">
        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
        <div className="h-5 bg-gray-200 rounded w-2/3"></div>
      </div>
      <div className="h-6 bg-gray-200 rounded-full w-20"></div>
    </div>
    <div className="space-y-2 pt-2 border-t border-gray-100">
      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
      <div className="h-3 bg-gray-200 rounded w-1/4"></div>
    </div>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="w-full bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden animate-pulse">
    <div className="h-12 bg-gray-50 border-b border-gray-200"></div>
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="h-16 border-b border-gray-100 flex items-center px-6 gap-4"
      >
        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/5"></div>
        <div className="h-6 bg-gray-200 rounded-full w-24"></div>
        <div className="h-4 bg-gray-200 rounded w-1/6 ml-auto"></div>
      </div>
    ))}
  </div>
);
