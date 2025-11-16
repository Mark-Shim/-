import React from 'react';

interface LoadingOverlayProps {
    message: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message }) => {
  return (
    <div className="absolute inset-0 bg-black bg-opacity-60 flex flex-col justify-center items-center z-10 rounded-lg">
      <div className="w-16 h-16 border-4 border-t-blue-500 border-gray-200 border-solid rounded-full animate-spin"></div>
      <p className="mt-4 text-white text-lg font-semibold">{message}</p>
    </div>
  );
};

export default LoadingOverlay;
