import React from 'react';
import { CalcResult } from '../types';

interface ResultDisplayProps {
  data: CalcResult | null;
  loading: boolean;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ data, loading }) => {
  return (
    <div className="absolute top-4 left-4 right-4 z-20 pointer-events-none flex justify-center">
      <div 
        className={`
          bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-lg rounded-2xl p-4 
          max-w-md w-full border border-gray-200 dark:border-gray-700
          transition-all duration-300 transform
          ${loading || data ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0'}
        `}
      >
        {loading ? (
          <div className="flex items-center justify-center space-x-3">
            <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-gray-600 dark:text-gray-300 font-medium">Analyzing...</span>
          </div>
        ) : data ? (
          <div className="text-center">
            {data.error ? (
              <p className="text-red-500 font-medium">{data.error}</p>
            ) : (
              <>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1 font-mono tracking-wider">
                  {data.expression}
                </p>
                <div className="text-3xl font-bold text-gray-900 dark:text-white bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-blue-600 dark:from-primary-400 dark:to-blue-400">
                  {data.result}
                </div>
              </>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};