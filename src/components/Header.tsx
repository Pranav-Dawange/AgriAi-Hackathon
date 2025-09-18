import React from 'react';
import { Wheat, BarChart3, Upload, Home, Book } from 'lucide-react';

interface HeaderProps {
  currentView: string;
  onNavigate: (view: 'home' | 'upload' | 'results' | 'report' | 'documentation') => void;
  hasResults: boolean;
  dark: boolean;
}

export const Header: React.FC<HeaderProps> = ({ currentView, onNavigate, hasResults, dark }) => {
  return (
    <header className="backdrop-blur supports-[backdrop-filter]:bg-white/60 bg-white/80 dark:supports-[backdrop-filter]:bg-sage-800/60 dark:bg-sage-800/80 sticky top-0 z-30 border-b border-sage-300/40 dark:border-sage-600/40 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.1)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.3)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-sage-100 to-harvest-100 dark:from-sage-700/30 dark:to-harvest-700/30 ring-1 ring-sage-200/50 dark:ring-sage-600/50">
              <Wheat className="h-8 w-8 text-sage-600 dark:text-sage-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-sage-900 dark:text-sage-100 tracking-tight font-agri">AgriSeed Analyzer</h1>
              <p className="text-xs text-sage-600 dark:text-sage-400">Smart Agricultural Analysis</p>
            </div>
          </div>
          
          <nav className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('home')}
              className={`group flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${  
                currentView === 'home'
                  ? 'bg-sage-600 text-white shadow-sm'
                  : 'text-sage-700 dark:text-sage-300 hover:text-sage-900 dark:hover:text-sage-100 hover:bg-sage-100 dark:hover:bg-sage-700'
              }`}
            >
              <Home className="h-4 w-4" />
              <span>Home</span>
            </button>
            
            <button
              onClick={() => onNavigate('upload')}
              className={`group flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                currentView === 'upload'
                  ? 'bg-sage-600 text-white shadow-sm'
                  : 'text-sage-700 dark:text-sage-300 hover:text-sage-900 dark:hover:text-sage-100 hover:bg-sage-100 dark:hover:bg-sage-700'
              }`}
            >
              <Upload className="h-4 w-4" />
              <span>Upload</span>
            </button>
            
            {hasResults && (
              <button
                onClick={() => onNavigate('results')}
                className={`group flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                  currentView === 'results'
                    ? 'bg-sage-600 text-white shadow-sm'
                    : 'text-sage-700 dark:text-sage-300 hover:text-sage-900 dark:hover:text-sage-100 hover:bg-sage-100 dark:hover:bg-sage-700'
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                <span>Results</span>
              </button>
            )}
            
            <button
              onClick={() => onNavigate('documentation')}
              className={`group flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
                currentView === 'documentation'
                  ? 'bg-sage-600 text-white shadow-sm'
                  : 'text-sage-700 dark:text-sage-300 hover:text-sage-900 dark:hover:text-sage-100 hover:bg-sage-100 dark:hover:bg-sage-700'
              }`}
            >
              <Book className="h-4 w-4" />
              <span>Guide</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};