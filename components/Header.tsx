import React, { useState } from 'react';
import type { TranslationSet } from '../types';
import HelpModal from './HelpModal';

interface HeaderProps {
    language: 'ko' | 'en';
    setLanguage: (lang: 'ko' | 'en') => void;
    t: TranslationSet;
}

const Header: React.FC<HeaderProps> = ({ language, setLanguage, t }) => {
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  return (
    <>
      <header className="w-full bg-white shadow-md p-4 mb-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="text-left">
              <h1 className="text-3xl font-bold text-gray-800">
              {t.title}
              </h1>
              <p className="text-gray-600 mt-1">
              {t.description}
              </p>
          </div>
          <div className="flex items-center space-x-2">
              <button
                  onClick={() => setIsHelpModalOpen(true)}
                  className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors bg-gray-200 text-gray-700 hover:bg-gray-300`}
              >
                  {t.helpButtonText}
              </button>
              <button
                  onClick={() => setLanguage('ko')}
                  className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${language === 'ko' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                  aria-pressed={language === 'ko'}
              >
                  KO
              </button>
              <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${language === 'en' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                  aria-pressed={language === 'en'}
              >
                  EN
              </button>
          </div>
        </div>
      </header>
      <HelpModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} t={t} />
    </>
  );
};

export default Header;