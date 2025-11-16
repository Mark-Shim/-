import React, { useState } from 'react';
import ItemCard from './ItemCard';
import type { ClothingItem, TranslationSet } from '../types';

interface DisplayableAISuggestion {
  name: string;
  pieces: ClothingItem[];
}

interface AIWardrobeProps {
    suggestions: DisplayableAISuggestion[];
    isLoading: boolean;
    t: TranslationSet;
    onGenerate: (situation: string) => void;
    isPortraitUploaded: boolean;
}

const SkeletonCard: React.FC = () => (
    <div className="p-2 bg-white rounded-lg shadow-sm flex flex-col items-center animate-pulse">
        <div className="w-24 h-24 bg-gray-300 rounded-md"></div>
        <div className="mt-2 h-4 w-20 bg-gray-300 rounded"></div>
    </div>
);

const ErrorIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const ErrorCard: React.FC<{ name: string, t: TranslationSet }> = ({ name, t }) => (
    <div className="p-2 bg-red-50 border border-red-200 rounded-lg shadow-sm flex flex-col items-center justify-center text-center h-full">
        <ErrorIcon />
        <p className="mt-2 text-sm font-medium text-gray-700">{name}</p>
        <p className="text-xs text-red-600">{t.errorGenerationFailedShort}</p>
    </div>
);


const AIWardrobe: React.FC<AIWardrobeProps> = ({ suggestions, isLoading, t, onGenerate, isPortraitUploaded }) => {
  const [situation, setSituation] = useState('');

  const handleGenerateClick = () => {
    if (situation.trim() && !isLoading) {
        onGenerate(situation.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleGenerateClick();
    }
  };
  
  return (
    <div className="w-full h-full bg-white p-4 rounded-lg shadow-lg overflow-y-auto max-h-[600px]">
      <h2 className="text-xl font-bold text-gray-800 mb-1 text-center">{t.aiWardrobeTitle}</h2>
      <p className="text-sm text-gray-500 text-center mb-4 border-b pb-2">{t.aiWardrobeDescription}</p>

      {!isPortraitUploaded ? (
        <p className="text-sm text-gray-500 text-center mt-4">{t.aiWardrobeUploadPrompt}</p>
      ) : (
        <div className="mb-4">
          <label htmlFor="situation-input" className="block text-sm font-medium text-gray-700 mb-1">{t.aiWardrobeInputPrompt}</label>
          <div className="flex space-x-2">
            <input
              id="situation-input"
              type="text"
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.aiWardrobePromptPlaceholder}
              className="flex-grow p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            />
            <button
              onClick={handleGenerateClick}
              disabled={isLoading || !situation.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed flex justify-center items-center w-[120px]"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-t-white border-transparent rounded-full animate-spin"></div>
              ) : (
                t.aiWardrobeGenerateButton
              )}
            </button>
          </div>
        </div>
      )}

      {/* Show loading skeletons while fetching initial suggestions */}
      {isLoading && suggestions.length === 0 && (
          <div className="space-y-4 mt-4">
              {[...Array(2)].map((_, i) => (
                   <div key={i} className="p-2 bg-gray-50 rounded-lg animate-pulse">
                      <div className="h-5 w-3/4 bg-gray-300 rounded mb-2 mx-auto"></div>
                      <div className="grid grid-cols-2 gap-4">
                         <SkeletonCard />
                         <SkeletonCard />
                       </div>
                   </div>
              ))}
          </div>
      )}
      
      {/* Show suggestions (with skeletons for pending images) as soon as they are available */}
      {suggestions.length > 0 && (
        <div className="space-y-6 mt-4">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <h3 className="text-md font-semibold text-gray-800 mb-3 text-center">{suggestion.name}</h3>
                <div className="grid grid-cols-2 gap-3">
                    {suggestion.pieces.map(piece => {
                       if (piece.src && piece.src !== 'error') {
                           return <ItemCard key={piece.id} item={piece} />;
                       }
                       if (piece.src === 'error') {
                           return <ErrorCard key={piece.id} name={piece.name} t={t} />;
                       }
                       return <SkeletonCard key={piece.id} />;
                    })}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default AIWardrobe;
