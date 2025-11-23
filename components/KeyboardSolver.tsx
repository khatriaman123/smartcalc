
import React, { useState } from 'react';
import { solveMathFromText } from '../services/geminiService';
import { TextMathResult } from '../types';

interface KeyboardSolverProps {
  isDark: boolean;
}

export const KeyboardSolver: React.FC<KeyboardSolverProps> = ({ isDark }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TextMathResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setResult(null);
    
    const data = await solveMathFromText(input);
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="w-full h-full overflow-y-auto p-4 md:p-8 flex flex-col items-center">
      <div className="max-w-3xl w-full space-y-6 pb-20">
        
        {/* Input Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
            Math Keyboard Solver
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="math-input" className="sr-only">Math Problem</label>
              <textarea
                id="math-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a math problem (e.g., Integrate x^2 from 0 to 5, or find the hypotenuse of a triangle with sides 3 and 4)"
                className="w-full p-4 rounded-xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-primary-500 dark:focus:border-primary-500 focus:outline-none transition-colors text-gray-800 dark:text-gray-100 text-lg resize-none h-32"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className={`
                  px-6 py-3 rounded-xl font-semibold text-white shadow-md transition-all flex items-center
                  ${loading || !input.trim() 
                    ? 'bg-gray-400 cursor-not-allowed' 
                    : 'bg-primary-600 hover:bg-primary-700 active:scale-95'}
                `}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Solving...
                  </>
                ) : 'Solve Problem'}
              </button>
            </div>
          </form>
        </div>

        {/* Result Section */}
        {result && (
          <div className="space-y-6 animate-fade-in-up">
            
            {/* Main Answer Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-primary-50 dark:bg-primary-900/20 p-6 border-b border-primary-100 dark:border-primary-900/30">
                <span className="text-sm font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                  Result
                </span>
                <div className="mt-2 text-3xl font-bold text-gray-900 dark:text-white font-handwriting">
                  {result.answer}
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">
                  Step-by-Step Explanation
                </h3>
                <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                  {result.explanation}
                </div>
              </div>
            </div>

            {/* Educational Resources / Learn More */}
            {result.relatedConcepts && result.relatedConcepts.length > 0 && (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-primary-500" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                  </svg>
                  Learn More & References
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {result.relatedConcepts.map((concept, idx) => (
                    <a 
                      key={idx} 
                      href={concept.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block group p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:bg-primary-50 dark:hover:bg-gray-700/50 transition-all duration-200"
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold text-gray-800 dark:text-gray-100 group-hover:text-primary-700 dark:group-hover:text-primary-400 mb-1">
                          {concept.topic}
                        </h4>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 group-hover:text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </div>
                      <p className="text-xs font-semibold text-primary-600 dark:text-primary-400 mb-2">
                        {concept.founder !== 'General Math' ? `Founder: ${concept.founder}` : 'Concept'}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {concept.description}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
