import React from 'react';
import type { TranslationSet } from '../types';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationSet;
}

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, t }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" 
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      <div 
        className="bg-white rounded-lg shadow-xl p-6 m-4 max-w-2xl w-full relative max-h-[90vh] overflow-y-auto" 
        onClick={e => e.stopPropagation()}
      >
        <h2 id="help-modal-title" className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">{t.helpTitle}</h2>
        
        <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">{t.helpOverviewTitle}</h3>
            <p className="text-gray-600">{t.helpOverviewText}</p>
        </div>

        <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">{t.helpFeaturesTitle}</h3>
            <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>{t.helpFeature1}</li>
                <li>{t.helpFeature2}</li>
                <li>{t.helpFeature3}</li>
                <li>{t.helpFeature4}</li>
            </ul>
        </div>

        <div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">{t.helpHowToTitle}</h3>
            <div className="space-y-3 text-gray-600">
                <p>{t.helpStep1}</p>
                <p>{t.helpStep2}</p>
                <p>{t.helpStep3}</p>
                <p>{t.helpStep4}</p>
            </div>
        </div>
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
          aria-label={t.helpClose}
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="text-right mt-6 border-t pt-4">
            <button
                onClick={onClose}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
                {t.helpClose}
            </button>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;
