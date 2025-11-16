import React, { useState, useCallback, useEffect } from 'react';
import ItemCard from './ItemCard';
import type { ClothingItem, TranslationSet } from '../types';

interface UserWardrobeProps {
    items: ClothingItem[];
    onItemsAdded: (files: File[]) => void;
    onUrlAdded: (url: string) => void;
    onItemRemoved: (id: number) => void;
    isLoading: boolean;
    t: TranslationSet;
}

const UserWardrobe: React.FC<UserWardrobeProps> = ({ items, onItemsAdded, onUrlAdded, onItemRemoved, isLoading, t }) => {
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(true);
    };
    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const imageFiles = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
            if(imageFiles.length > 0) {
                onItemsAdded(imageFiles);
            }
            return;
        }
        
        const url = e.dataTransfer.getData('text/uri-list');
        if (url) {
            onUrlAdded(url);
            return;
        }
    };
    
    const handlePaste = useCallback((event: ClipboardEvent) => {
        const pastedItems = event.clipboardData?.items;
        if (!pastedItems) return;

        const imageFiles: File[] = [];
        // FIX: Convert DataTransferItemList to an array to ensure proper type inference.
        for (const item of Array.from(pastedItems)) {
            if (item.type.includes('image')) {
                const file = item.getAsFile();
                if (file) {
                    imageFiles.push(file);
                }
            }
        }
        if (imageFiles.length > 0) {
             event.preventDefault();
             onItemsAdded(imageFiles);
        }
    }, [onItemsAdded]);

    useEffect(() => {
        const wardrobeElement = document.getElementById('user-wardrobe');
        wardrobeElement?.addEventListener('paste', handlePaste);
        return () => {
            wardrobeElement?.removeEventListener('paste', handlePaste);
        };
    }, [handlePaste]);

    return (
        <div id="user-wardrobe" className="w-full h-full bg-white p-4 rounded-lg shadow-lg overflow-y-auto max-h-[600px]">
            <h2 className="text-xl font-bold text-gray-800 mb-2 text-center border-b pb-2">{t.userWardrobeTitle}</h2>
            
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`p-4 mb-4 border-2 border-dashed rounded-lg text-center transition-colors ${isDragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
            >
                <p className="text-sm text-gray-600">{t.userWardrobeDescription}</p>
            </div>
            
            {isLoading && (
                <div className="flex justify-center items-center my-2">
                    <div className="w-6 h-6 border-2 border-t-blue-500 border-gray-200 border-solid rounded-full animate-spin"></div>
                    <p className="ml-2 text-sm text-gray-500">{t.addingItem}</p>
                </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
                {items.map(item => (
                    <ItemCard key={item.id} item={item} onRemove={onItemRemoved} />
                ))}
            </div>
        </div>
    );
};

export default UserWardrobe;