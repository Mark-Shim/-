import React from 'react';
import type { TranslationSet } from '../types';

interface ActionButtonsProps {
  onReset: () => void;
  onDownload: () => void;
  isImageReady: boolean;
  editMode: 'add' | 'replace';
  onEditModeChange: (mode: 'add' | 'replace') => void;
  t: TranslationSet;
}

const ResetIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4l16 16" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;


const ActionButtons: React.FC<ActionButtonsProps> = ({ onReset, onDownload, isImageReady, editMode, onEditModeChange, t }) => {
  return (
    <div className="flex flex-col items-center mt-4 space-y-4">
      <div className="flex items-center space-x-2 p-1 bg-gray-200 rounded-lg">
        <span className="text-sm font-semibold text-gray-700 mx-2">{t.tryOnMode}:</span>
        <button
          onClick={() => onEditModeChange('add')}
          className={`px-4 py-1 text-sm font-semibold rounded-md transition-colors ${editMode === 'add' ? 'bg-blue-600 text-white shadow-sm' : 'bg-transparent text-gray-600 hover:bg-gray-300'}`}
          aria-pressed={editMode === 'add'}
        >
          {t.add}
        </button>
        <button
          onClick={() => onEditModeChange('replace')}
          className={`px-4 py-1 text-sm font-semibold rounded-md transition-colors ${editMode === 'replace' ? 'bg-blue-600 text-white shadow-sm' : 'bg-transparent text-gray-600 hover:bg-gray-300'}`}
           aria-pressed={editMode === 'replace'}
        >
          {t.replace}
        </button>
      </div>
      <div className="flex justify-center space-x-4">
        <button
          onClick={onReset}
          className="flex items-center justify-center px-4 py-2 bg-gray-600 text-white rounded-md shadow-sm hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-all"
        >
          <ResetIcon />
          {t.newPhoto}
        </button>
        <button
          onClick={onDownload}
          disabled={!isImageReady}
          className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed transition-all"
        >
          <DownloadIcon />
          {t.download}
        </button>
      </div>
    </div>
  );
};

export default ActionButtons;