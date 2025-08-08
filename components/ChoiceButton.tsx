
import React from 'react';
import LoadingSpinner from './LoadingSpinner';

interface ChoiceButtonProps {
  text: string;
  onClick: () => void;
  disabled: boolean;
  isLoading?: boolean;
}

const ChoiceButton: React.FC<ChoiceButtonProps> = ({ text, onClick, disabled, isLoading }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full flex justify-center items-center text-left px-6 py-4 border border-indigo-400/30 rounded-lg 
        bg-indigo-900/20 text-indigo-200 hover:bg-indigo-800/40 hover:border-indigo-400/60
        transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75
        disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-800/30 disabled:border-gray-600/30
      `}
    >
      {isLoading ? <LoadingSpinner /> : <span className="text-center">{text}</span>}
    </button>
  );
};

export default ChoiceButton;
