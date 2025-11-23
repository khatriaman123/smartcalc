import React, { useState, useEffect } from 'react';
import { CanvasBoard } from './components/CanvasBoard';
import { Toolbar } from './components/Toolbar';
import { KeyboardSolver } from './components/KeyboardSolver';
import { solveMathFromImage } from './services/geminiService';
import { CalcResult, Theme, Stroke } from './types';

type Tab = 'canvas' | 'keyboard';

function App() {
  const [theme, setTheme] = useState<Theme>(Theme.LIGHT);
  const [result, setResult] = useState<CalcResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('canvas');

  // Initialize Theme
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === Theme.DARK);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme(Theme.DARK);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === Theme.LIGHT ? Theme.DARK : Theme.LIGHT;
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === Theme.DARK);
  };

  const handleCanvasUpdate = async (imageBase64: string) => {
    if (strokes.length === 0) return;
    
    setLoading(true);
    const data = await solveMathFromImage(imageBase64);
    
    // Only display result if an equals sign is present in the detected expression or if there's an error
    if (data.error) {
        setResult(data);
    } else if (data.expression && data.expression.includes('=')) {
        setResult(data);
    } else {
        // If incomplete (e.g., "2 + 2"), wait for user to write "="
        setResult(null);
    }
    
    setLoading(false);
  };

  const clearCanvas = () => {
    setStrokes([]);
    setResult(null);
  };

  const undoLastStroke = () => {
    setStrokes(prev => {
      const newStrokes = prev.slice(0, -1);
      return newStrokes;
    });
    // Always clear result on undo as the expression changed
    setResult(null);
  };

  const handleDrawStart = () => {
    // Clear the result when user starts drawing again
    if (result) {
        setResult(null);
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 transition-colors duration-300 flex flex-col">
      
      {/* Background Grid Pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.05] dark:opacity-[0.05] z-0"
        style={{
          backgroundImage: theme === Theme.LIGHT 
            ? 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)' 
            : 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      />

      {/* Tab Navigation */}
      <div className="relative z-30 pt-4 px-4 flex justify-center w-full">
        <div className="bg-white dark:bg-gray-800 p-1 rounded-full shadow-md border border-gray-200 dark:border-gray-700 flex space-x-1">
          <button
            onClick={() => setActiveTab('canvas')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === 'canvas'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Canvas
          </button>
          <button
            onClick={() => setActiveTab('keyboard')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
              activeTab === 'keyboard'
                ? 'bg-primary-600 text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            Keyboard
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full relative z-10 overflow-hidden">
        {activeTab === 'canvas' ? (
          <CanvasBoard 
            isDark={theme === Theme.DARK} 
            onCanvasUpdate={handleCanvasUpdate}
            strokes={strokes}
            setStrokes={setStrokes}
            result={result}
            onDrawStart={handleDrawStart}
          />
        ) : (
          <KeyboardSolver isDark={theme === Theme.DARK} />
        )}
      </main>

      {/* Toolbar - Only visible in Canvas Mode */}
      {activeTab === 'canvas' && (
        <Toolbar 
          onClear={clearCanvas} 
          onUndo={undoLastStroke} 
          isDark={theme === Theme.DARK} 
          toggleTheme={toggleTheme}
          canUndo={strokes.length > 0}
        />
      )}

      {/* Theme Toggle (Keyboard Mode) - Integrated into Layout or duplicated if Toolbar is hidden */}
      {activeTab === 'keyboard' && (
        <div className="absolute bottom-6 right-6 z-20">
             <button
                onClick={toggleTheme}
                className="p-3 bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 rounded-full text-gray-700 dark:text-yellow-400 transition-colors"
                title={theme === Theme.DARK ? "Light Mode" : "Dark Mode"}
            >
                {theme === Theme.DARK ? (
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
      )}
      
      <div className="absolute bottom-2 left-2 text-xs text-gray-400 pointer-events-none select-none z-0">
        Powered by WebCraftByAman
      </div>
    </div>
  );
}

export default App;
