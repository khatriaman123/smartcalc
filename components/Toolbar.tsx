import React from 'react';

interface ToolbarProps {
  onClear: () => void;
  onUndo: () => void;
  isDark: boolean;
  toggleTheme: () => void;
  canUndo: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({ 
  onClear, 
  onUndo, 
  isDark, 
  toggleTheme,
  canUndo 
}) => {
  return (
    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center space-x-4 bg-white dark:bg-gray-800 p-2 rounded-full shadow-xl border border-gray-200 dark:border-gray-700 z-20">
      
      {/* Undo Button */}
      <button
        onClick={onUndo}
        disabled={!canUndo}
        className={`p-3 rounded-full transition-colors ${
          canUndo 
            ? 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200' 
            : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
        }`}
        title="Undo"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
        </svg>
      </button>

      {/* Clear Button */}
      <button
        onClick={onClear}
        className="p-3 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 rounded-full transition-colors"
        title="Clear Canvas"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>

      {/* Theme Toggle */}
      <div className="w-px h-8 bg-gray-200 dark:bg-gray-700 mx-2"></div>

      <button
        onClick={toggleTheme}
        className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full text-gray-700 dark:text-yellow-400 transition-colors"
        title={isDark ? "Light Mode" : "Dark Mode"}
      >
        {isDark ? (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>

    </div>
  );
};