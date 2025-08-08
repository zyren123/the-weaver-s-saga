
import React from 'react';
import type { HistoryStep } from '../types';

interface HistorySidebarProps {
  isVisible: boolean;
  history: HistoryStep[];
  onClose: () => void;
  onRewind: (index: number) => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ isVisible, history, onClose, onRewind }) => {
  return (
    <div
      className={`fixed top-0 right-0 h-full w-full max-w-md bg-gray-900/80 backdrop-blur-md shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
        isVisible ? 'translate-x-0' : 'translate-x-full'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-title"
      aria-hidden={!isVisible}
    >
      <div className="flex flex-col h-full">
        <header className="flex items-center justify-between p-4 border-b border-indigo-500/20 flex-shrink-0">
          <h2 id="history-title" className="text-2xl font-bold text-indigo-300">Story History</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            aria-label="Close history"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="flex-grow overflow-y-auto p-4 space-y-4 font-sans">
          {history.map((step, index) => (
            <div key={index} className="bg-black/20 p-4 rounded-lg border border-indigo-400/20 animate-fade-in">
              <p className="text-sm text-indigo-300/80 font-semibold mb-2">
                Chapter {index + 1}: {step.triggeringChoice}
              </p>
              <p className="text-gray-300 text-base line-clamp-3">
                {step.story}
              </p>
              <div className="mt-3 text-right">
                <button
                  onClick={() => onRewind(index)}
                  className="px-4 py-2 text-sm bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition-colors duration-200 disabled:bg-indigo-800/50 disabled:text-gray-400 disabled:cursor-not-allowed"
                  disabled={index === history.length - 1}
                  aria-label={`Rewind to Chapter ${index + 1}`}
                >
                  Rewind Here
                </button>
              </div>
            </div>
          ))}
          {history.length === 0 && (
            <p className="text-gray-400 text-center py-8">Your story is just beginning.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistorySidebar;
