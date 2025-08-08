
import React, { useState, useCallback, useEffect } from 'react';
import type { GameState, HistoryStep } from './types';
import { generateStoryAndImagePrompt, generateImage } from './services/geminiService';
import ChoiceButton from './components/ChoiceButton';
import LoadingSpinner from './components/LoadingSpinner';
import HistorySidebar from './components/HistorySidebar';

const initialState: GameState = {
  story: 'Loading your adventure...',
  choices: [],
  imageUrl: null,
  isGenerating: true,
  gameOver: false,
  history: [],
};

const languages: Record<string, string> = { 
  English: 'English', 
  Japanese: '日本語', 
  Korean: '한국어', 
  Chinese: '中文' 
};

function App() {
  const [gameState, setGameState] = useState<GameState>(initialState);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [language, setLanguage] = useState('English');
  const [isHistoryVisible, setIsHistoryVisible] = useState(false);

  const startGame = useCallback(async (lang: string) => {
    setGameState(prev => ({ 
        ...initialState, 
        story: 'A new story is beginning...', 
        isGenerating: true,
        imageUrl: null,
    }));
    setSelectedChoice(null);

    const firstChoice = `Start a new fantasy adventure in ${lang}.`;
    const storyResponse = await generateStoryAndImagePrompt('', firstChoice, lang);
    const newImageUrl = await generateImage(storyResponse.imagePrompt);

    const firstStep: HistoryStep = {
        story: storyResponse.story,
        choices: storyResponse.choices,
        imageUrl: newImageUrl,
        triggeringChoice: `Begin adventure in ${lang}`,
    };

    setGameState({
      story: storyResponse.story,
      choices: storyResponse.choices,
      imageUrl: newImageUrl,
      isGenerating: false,
      gameOver: storyResponse.gameOver,
      history: [firstStep],
    });
  }, []);

  useEffect(() => {
    startGame(language);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const handleChoice = useCallback(async (choice: string) => {
    if (gameState.isGenerating || gameState.gameOver) return;

    setGameState(prev => ({ ...prev, isGenerating: true, imageUrl: null, story: 'The threads of fate are weaving...' }));
    setSelectedChoice(choice);

    const storyContext = gameState.history.map(step => step.story).join('\n\n');

    const storyResponse = await generateStoryAndImagePrompt(storyContext, choice, language);
    const newImageUrl = await generateImage(storyResponse.imagePrompt);

    const newStep: HistoryStep = {
        story: storyResponse.story,
        choices: storyResponse.choices,
        imageUrl: newImageUrl,
        triggeringChoice: choice,
    };

    setGameState(prev => ({
      story: newStep.story,
      choices: newStep.choices,
      imageUrl: newStep.imageUrl,
      isGenerating: false,
      gameOver: storyResponse.gameOver,
      history: [...prev.history, newStep],
    }));
    setSelectedChoice(null);
  }, [gameState.isGenerating, gameState.gameOver, gameState.history, language]);
  
  const handleRewind = (index: number) => {
    if (index >= gameState.history.length - 1) return;

    const targetStep = gameState.history[index];
    const newHistory = gameState.history.slice(0, index + 1);

    setGameState({
        story: targetStep.story,
        choices: targetStep.choices,
        imageUrl: targetStep.imageUrl,
        history: newHistory,
        gameOver: false,
        isGenerating: false,
    });
    setIsHistoryVisible(false);
  };

  const handleRestart = () => {
    startGame(language);
  };
  
  const handleLanguageChange = (newLanguage: string) => {
    if (newLanguage === language) return;
    setLanguage(newLanguage);
    startGame(newLanguage);
  };

  return (
    <div className="min-h-screen bg-gray-900 font-serif text-gray-200 flex flex-col items-center p-4 sm:p-8">
      <HistorySidebar
        isVisible={isHistoryVisible}
        history={gameState.history}
        onClose={() => setIsHistoryVisible(false)}
        onRewind={handleRewind}
      />
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-6">
          <h1 className="text-4xl sm:text-5xl font-bold text-indigo-300 tracking-wider [text-shadow:_0_2px_4px_rgb(0_0_0_/_40%)]">
            The Weaver's Saga
          </h1>
          <p className="text-indigo-400/80 mt-2 font-sans">Your story, imagined by AI</p>
          <div className="flex justify-center flex-wrap items-center gap-2 sm:gap-3 mt-4 font-sans">
            {Object.entries(languages).map(([key, value]) => (
              <button
                key={key}
                onClick={() => handleLanguageChange(key)}
                className={`px-3 py-1 text-sm rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-400 ${
                  language === key
                    ? 'bg-indigo-500 text-white font-semibold shadow'
                    : 'bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/60'
                }`}
              >
                {value}
              </button>
            ))}
            <button
              onClick={() => setIsHistoryVisible(true)}
              className="flex items-center px-3 py-1 text-sm rounded-md transition-colors duration-200 bg-indigo-900/40 text-indigo-300 hover:bg-indigo-800/60 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-400"
              aria-label="View story history"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              History
            </button>
          </div>
        </header>

        <main className="bg-black/20 backdrop-blur-sm shadow-2xl shadow-indigo-900/20 rounded-xl overflow-hidden border border-indigo-500/20">
          <div className="w-full aspect-video bg-gray-800/50 relative flex items-center justify-center">
            {gameState.isGenerating && !gameState.imageUrl ? (
                <div className="absolute inset-0 bg-gray-900/80 flex flex-col items-center justify-center animate-fade-in">
                  <LoadingSpinner />
                  <p className="mt-4 text-lg text-white font-sans">Imagining the scene...</p>
                </div>
            ) : (
              <img
                key={gameState.imageUrl || 'placeholder'}
                src={gameState.imageUrl || `https://picsum.photos/1280/720?grayscale&blur=5`}
                alt="Scene from the adventure"
                className="w-full h-full object-cover animate-fade-in"
              />
            )}
          </div>
          
          <div className="p-6 sm:p-8">
            <div className="min-h-[6rem] mb-6 flex items-center justify-center">
                {gameState.isGenerating && !gameState.story.startsWith('A new story') ? 
                  <p className="text-lg sm:text-xl leading-relaxed text-gray-400 animate-pulse">The threads of fate are weaving...</p> : 
                  <p className="text-lg sm:text-xl leading-relaxed text-gray-300">{gameState.story}</p>
                }
            </div>

            {gameState.gameOver ? (
              <div className="text-center font-sans animate-fade-in">
                <h2 className="text-2xl font-bold text-indigo-300 mb-4">The End</h2>
                <button
                    onClick={handleRestart}
                    className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-500 transition-colors duration-200"
                >
                    Play Again
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-sans">
                {gameState.isGenerating && gameState.choices.length === 0 ? (
                  <>
                    <div className="w-full h-[58px] bg-gray-800/30 rounded-lg animate-pulse"></div>
                    <div className="w-full h-[58px] bg-gray-800/30 rounded-lg animate-pulse"></div>
                  </>
                ) : (
                  gameState.choices.map((choice, index) => (
                    <ChoiceButton
                      key={index}
                      text={choice}
                      onClick={() => handleChoice(choice)}
                      disabled={gameState.isGenerating}
                      isLoading={gameState.isGenerating && selectedChoice === choice}
                    />
                  ))
                )}
              </div>
            )}
          </div>
        </main>
        
        <footer className="text-center mt-8 text-sm text-gray-500 font-sans">
            <p>Powered by Google Gemini & Pollinations.ai. Each adventure is unique.</p>
        </footer>
      </div>
      <style>{`
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in {
            animation: fade-in 0.8s ease-in-out;
        }
      `}</style>
    </div>
  );
}

export default App;
