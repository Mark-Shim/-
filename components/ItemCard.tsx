import React from 'react';
import type { ClothingItem } from '../types';

interface ItemCardProps {
    item: ClothingItem;
    onRemove?: (id: number) => void;
}

const RemoveIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);


const ItemCard: React.FC<ItemCardProps> = ({ item, onRemove }) => {
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        e.dataTransfer.setData("application/json", JSON.stringify(item));
    };

    const handleRemoveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation(); // Prevent drag from starting on remove click
        if (onRemove) {
            onRemove(item.id);
        }
    };

    return (
        <div className="relative group">
            <div
                draggable
                onDragStart={handleDragStart}
                className="p-2 bg-white rounded-lg shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow flex flex-col items-center h-full"
                title={`Drag to try on: ${item.name}`}
            >
                <img src={item.src} alt={item.name} className="w-24 h-24 object-cover rounded-md" />
                <p className="mt-2 text-sm font-medium text-gray-700 text-center flex-grow flex items-center justify-center">{item.name}</p>
            </div>
            {onRemove && (
                 <button 
                    onClick={handleRemoveClick}
                    className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-opacity focus:opacity-100 focus:outline-none"
                    aria-label={`Remove ${item.name}`}
                >
                   <RemoveIcon />
                </button>
            )}
        </div>
    );
};

export default ItemCard;