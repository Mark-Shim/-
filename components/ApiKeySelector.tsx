import React from 'react';

interface ApiKeySelectorProps {
  onSelectKey: () => void;
}

const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onSelectKey }) => {
  return (
    <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 m-4 max-w-md w-full text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">API Key Required</h2>
        <p className="text-gray-600 mb-6">
          To use the generative AI features of this application, you need to select a Google AI API key. Your key will be stored securely in your browser.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          Project charges may apply. <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Learn more about billing.</a>
        </p>
        <button
          onClick={onSelectKey}
          className="w-full px-4 py-3 bg-blue-600 text-white font-semibold rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
        >
          Select API Key
        </button>
      </div>
    </div>
  );
};

export default ApiKeySelector;
