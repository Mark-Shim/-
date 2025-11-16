import React from 'react';
import ImageUploader from './ImageUploader';
import LoadingOverlay from './LoadingOverlay';
import type { ClothingItem, TranslationSet, ImageState } from '../types';

interface CanvasAreaProps {
    portraitImage: ImageState | null;
    editedImage: ImageState | null;
    isLoading: boolean;
    onImageUpload: (file: File) => void;
    onImageUrlUpload: (url: string) => void;
    onItemDrop: (item: ClothingItem) => void;
    onTakePhotoClick: () => void;
    t: TranslationSet;
}

const CanvasArea: React.FC<CanvasAreaProps> = ({ portraitImage, editedImage, isLoading, onImageUpload, onImageUrlUpload, onItemDrop, onTakePhotoClick, t }) => {
    
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();

        const itemString = e.dataTransfer.getData("application/json");
        if (itemString && portraitImage) {
            try {
                const item: ClothingItem = JSON.parse(itemString);
                onItemDrop(item);
                return;
            } catch (error) {
                console.error("Failed to parse dropped item data:", error);
            }
        }
        
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('image/')) {
                onImageUpload(file);
            }
            return;
        }
        
        const url = e.dataTransfer.getData('text/uri-list');
        if (url) {
            onImageUrlUpload(url);
            return;
        }
    };
    
    const finalImage = editedImage || portraitImage;
    const imageToDisplay = finalImage ? `data:${finalImage.mimeType};base64,${finalImage.data}` : null;


    return (
        <div 
            className="w-full h-[600px] bg-white rounded-lg shadow-lg relative flex justify-center items-center"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            aria-label="Image canvas and drop zone"
        >
            {isLoading && <LoadingOverlay message={t.styling} />}
            {imageToDisplay ? (
                <img 
                    src={imageToDisplay} 
                    alt="User portrait" 
                    className="max-w-full max-h-full object-contain rounded-lg"
                />
            ) : (
                <div className="w-full h-full">
                    <ImageUploader onImageUpload={onImageUpload} onTakePhotoClick={onTakePhotoClick} t={t} />
                </div>
            )}
        </div>
    );
};

export default CanvasArea;