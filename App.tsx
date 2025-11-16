
import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import CanvasArea from './components/CanvasArea';
import ActionButtons from './components/ActionButtons';
import AIWardrobe from './components/AIWardrobe';
import UserWardrobe from './components/UserWardrobe';
import CameraModal from './components/CameraModal';
import ApiKeySelector from './components/ApiKeySelector';
import { fileToBase64, urlToFile } from './utils/imageUtils';
import { generateStyledImage, generateAIWardrobeSuggestions, generateWardrobeItemImage, generateClothingItemName } from './services/geminiService';
import { translations } from './constants';
import type { ClothingItem, ImageState } from './types';

type Language = 'ko' | 'en';
type EditMode = 'add' | 'replace';

interface LoadingState {
    styling: boolean;
    generatingWardrobe: boolean;
    addingUserItem: boolean;
}

interface DisplayableAISuggestion {
  name: string;
  pieces: ClothingItem[];
}

// Extend window type for aistudio
declare global {
    // FIX: Define and use the AIStudio interface to match existing global type definitions for window.aistudio, resolving a TypeScript error.
    interface AIStudio {
        hasSelectedApiKey: () => Promise<boolean>;
        openSelectKey: () => Promise<void>;
    }
    interface Window {
        aistudio: AIStudio;
    }
}

const App: React.FC = () => {
    const [portraitImage, setPortraitImage] = useState<ImageState | null>(null);
    const [editedImage, setEditedImage] = useState<ImageState | null>(null);
    const [isLoading, setIsLoading] = useState<LoadingState>({ styling: false, generatingWardrobe: false, addingUserItem: false });
    const [error, setError] = useState<string | null>(null);
    const [language, setLanguage] = useState<Language>('ko');
    const [editMode, setEditMode] = useState<EditMode>('add');
    const [aiWardrobeSuggestions, setAiWardrobeSuggestions] = useState<DisplayableAISuggestion[]>([]);
    const [userItems, setUserItems] = useState<ClothingItem[]>([]);
    const [aiWardrobeSituation, setAiWardrobeSituation] = useState<string>('');
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [isKeySelected, setIsKeySelected] = useState(false);

    const t = translations[language];

    useEffect(() => {
        const checkKey = async () => {
            if (await window.aistudio.hasSelectedApiKey()) {
                setIsKeySelected(true);
            }
        };
        checkKey();
    }, []);

    const handleSelectKey = async () => {
        await window.aistudio.openSelectKey();
        // Assume success and update state to unblock UI, letting the next API call verify.
        setIsKeySelected(true);
    };

    const handleApiError = useCallback((err: unknown, defaultMessage: string): boolean => {
        console.error(err);
        if (err instanceof Error && (err.message.includes("Requested entity was not found.") || err.message.includes("API_KEY"))) {
            setError("API Key is invalid or missing permissions. Please select a valid key to continue.");
            setIsKeySelected(false);
            return true; // Indicates a key error was handled
        }
        setError(defaultMessage);
        return false;
    }, []);

    const fetchAIWardrobe = useCallback(async (situation: string) => {
        if (!portraitImage) {
            setError(t.errorPortraitFirst);
            return;
        }
        setAiWardrobeSituation(situation);
        setIsLoading(prev => ({ ...prev, generatingWardrobe: true }));
        setError(null);
        setAiWardrobeSuggestions([]);
        try {
            const suggestions = await generateAIWardrobeSuggestions(portraitImage.data, portraitImage.mimeType, situation);

            const placeholderSuggestions = suggestions.map(s => ({
                name: s.name,
                pieces: s.pieces.map(p => ({
                    id: Math.random(),
                    name: p.name,
                    src: '',
                    type: 'generated' as const,
                })),
            }));
            setAiWardrobeSuggestions(placeholderSuggestions);

            const piecesToGenerate = suggestions.flatMap((suggestion, sIndex) => 
                suggestion.pieces.map((piece, pIndex) => ({
                    prompt: piece.imagePrompt,
                    name: piece.name,
                    placeholderId: placeholderSuggestions[sIndex].pieces[pIndex].id,
                }))
            );

            for (const piece of piecesToGenerate) {
                try {
                    await new Promise(resolve => setTimeout(resolve, 5000));
                    const imageUrl = await generateWardrobeItemImage(piece.prompt);
                    setAiWardrobeSuggestions(currentSuggestions =>
                        currentSuggestions.map(s => ({ ...s, pieces: s.pieces.map(p => p.id === piece.placeholderId ? { ...p, src: imageUrl } : p) }))
                    );
                } catch (imageGenError) {
                    console.error(`Failed to generate image for "${piece.name}":`, imageGenError);
                    if (handleApiError(imageGenError, '')) return; // Stop on key error
                    setAiWardrobeSuggestions(currentSuggestions =>
                        currentSuggestions.map(s => ({ ...s, pieces: s.pieces.map(p => p.id === piece.placeholderId ? { ...p, src: 'error' } : p) }))
                    );
                }
            }
        } catch (err) {
            handleApiError(err, t.errorWardrobe);
        } finally {
            setIsLoading(prev => ({ ...prev, generatingWardrobe: false }));
        }
    }, [portraitImage, t, handleApiError]);

    const handleImageUpload = useCallback(async (file: File) => {
        setError(null);
        setEditedImage(null);
        setUserItems([]);
        setAiWardrobeSuggestions([]);
        try {
            const base64Data = await fileToBase64(file);
            const imageState = { data: base64Data, mimeType: file.type };
            setPortraitImage(imageState);
        } catch (err) {
            setError(t.errorUpload);
            console.error(err);
        }
    }, [t.errorUpload]);
    
    const handleUserItemsAdded = useCallback(async (files: File[]) => {
        setIsLoading(prev => ({ ...prev, addingUserItem: true }));
        setError(null);
        try {
            const newItemsPromises = files.map(async (file, index) => {
                const base64Data = await fileToBase64(file);
                const defaultName = file.name.split('.')[0];
                let itemName = defaultName;
                try {
                    const generatedName = await generateClothingItemName(base64Data, file.type);
                    if (generatedName) itemName = generatedName;
                } catch(nameGenError) {
                    if (handleApiError(nameGenError, '')) throw nameGenError;
                    console.error("Failed to generate item name, using default:", nameGenError);
                }
                
                return { id: Date.now() + index, name: itemName, src: `data:${file.type};base64,${base64Data}`, type: 'accessory' as const } as ClothingItem
            });
            const newItems = await Promise.all(newItemsPromises);
            setUserItems(prev => [...prev, ...newItems]);
        } catch (error) {
            if (!(error instanceof Error && error.message.includes("Requested entity was not found."))) {
                handleApiError(error, t.errorUpload);
            }
        } finally {
             setIsLoading(prev => ({ ...prev, addingUserItem: false }));
        }
    }, [t.errorUpload, handleApiError]);

    const handleUserUrlAdded = useCallback(async (url: string) => {
        setIsLoading(prev => ({ ...prev, addingUserItem: true }));
        setError(null);
        try {
            const file = await urlToFile(url);
            const base64Data = await fileToBase64(file);
            const defaultName = file.name.split('.')[0] || "Web Item";
            let itemName = defaultName;
            try {
                const generatedName = await generateClothingItemName(base64Data, file.type);
                if(generatedName) itemName = generatedName;
            } catch(nameGenError) {
                 if (handleApiError(nameGenError, '')) return;
                 console.error("Failed to generate item name, using default:", nameGenError);
            }

            const newItem: ClothingItem = { id: Date.now(), name: itemName, src: `data:${file.type};base64,${base64Data}`, type: 'accessory' };
            setUserItems(prev => [...prev, newItem]);
        } catch (error) {
            handleApiError(error, t.errorUrl);
        } finally {
            setIsLoading(prev => ({ ...prev, addingUserItem: false }));
        }
    }, [t.errorUrl, handleApiError]);

    const handleImageUrlUpload = useCallback(async (url: string) => {
        setError(null);
        try {
            const file = await urlToFile(url);
            await handleImageUpload(file);
        } catch (err) {
            setError(t.errorUrl);
            console.error(err);
        }
    }, [handleImageUpload, t.errorUrl]);

    useEffect(() => {
        const handlePaste = (event: ClipboardEvent) => {
            if (document.activeElement && document.activeElement.closest('#user-wardrobe')) return;
            const items = event.clipboardData?.items;
            if (!items) return;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf('image') !== -1) {
                    const file = items[i].getAsFile();
                    if (file) {
                        event.preventDefault();
                        handleImageUpload(file);
                    }
                    break;
                }
            }
        };
        document.addEventListener('paste', handlePaste);
        return () => document.removeEventListener('paste', handlePaste);
    }, [handleImageUpload]);

    const handleItemDrop = async (item: ClothingItem) => {
        const baseImage = editMode === 'add' ? (editedImage || portraitImage) : portraitImage;
        if (!baseImage) {
            setError(t.errorPortraitFirst);
            return;
        }
        setIsLoading(prev => ({...prev, styling: true}));
        setError(null);
        try {
            const situationForTryOn = item.type === 'generated' ? aiWardrobeSituation : undefined;
            const newImage = await generateStyledImage(baseImage.data, baseImage.mimeType, item, editMode, situationForTryOn);
            setEditedImage(newImage);
        } catch (err) {
            const message = err instanceof Error ? `${t.errorGenerate}: ${err.message}` : t.errorGenerateFailed;
            handleApiError(err, message);
        } finally {
            setIsLoading(prev => ({...prev, styling: false}));
        }
    };

    const handleReset = () => {
        setPortraitImage(null);
        setEditedImage(null);
        setError(null);
        setAiWardrobeSuggestions([]);
        setUserItems([]);
        setEditMode('add');
        setAiWardrobeSituation('');
    };

    const handleDownload = () => {
        const imageToDownload = editedImage || portraitImage;
        if (!imageToDownload) return;
        const link = document.createElement('a');
        link.href = `data:${imageToDownload.mimeType};base64,${imageToDownload.data}`;
        link.download = 'virtual-try-on.jpeg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const handleUserItemRemoved = (id: number) => {
        setUserItems(prevItems => prevItems.filter(item => item.id !== id));
    };

    const handleCapture = useCallback((file: File) => {
        handleImageUpload(file);
        setIsCameraOpen(false);
    }, [handleImageUpload]);

    return (
        <div className="min-h-screen bg-gray-100 font-sans">
            {!isKeySelected && <ApiKeySelector onSelectKey={handleSelectKey} />}
            <div className={!isKeySelected ? 'filter blur-sm pointer-events-none' : ''}>
                <Header language={language} setLanguage={setLanguage} t={t}/>
                <main className="max-w-7xl mx-auto p-4">
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
                            <strong className="font-bold">{t.errorTitle} </strong>
                            <span className="block sm:inline">{error}</span>
                            <span className="absolute top-0 bottom-0 right-0 px-4 py-3" onClick={() => setError(null)}>
                                <svg className="fill-current h-6 w-6 text-red-500" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="_0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/></svg>
                            </span>
                        </div>
                    )}
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        <div className="lg:col-span-1">
                            <AIWardrobe 
                                suggestions={aiWardrobeSuggestions} 
                                isLoading={isLoading.generatingWardrobe} 
                                t={t}
                                onGenerate={fetchAIWardrobe}
                                isPortraitUploaded={!!portraitImage}
                            />
                        </div>
                        <div className="lg:col-span-2">
                            <CanvasArea
                                portraitImage={portraitImage}
                                editedImage={editedImage}
                                isLoading={isLoading.styling}
                                onImageUpload={handleImageUpload}
                                onImageUrlUpload={handleImageUrlUpload}
                                onItemDrop={handleItemDrop}
                                onTakePhotoClick={() => setIsCameraOpen(true)}
                                t={t}
                            />
                            <ActionButtons
                                onReset={handleReset}
                                onDownload={handleDownload}
                                isImageReady={!!editedImage || !!portraitImage}
                                editMode={editMode}
                                onEditModeChange={setEditMode}
                                t={t}
                            />
                            {portraitImage && !isLoading.styling && (
                                <p className="text-center text-gray-600 mt-4 animate-pulse">
                                    {t.instructionDrag}
                                </p>
                            )}
                        </div>
                        <div className="lg:col-span-1">
                            <UserWardrobe
                                items={userItems}
                                onItemsAdded={handleUserItemsAdded}
                                onUrlAdded={handleUserUrlAdded}
                                onItemRemoved={handleUserItemRemoved}
                                isLoading={isLoading.addingUserItem}
                                t={t}
                            />
                        </div>
                    </div>
                </main>
                <CameraModal 
                    isOpen={isCameraOpen}
                    onClose={() => setIsCameraOpen(false)}
                    onCapture={handleCapture}
                    t={t}
                />
            </div>
        </div>
    );
};

export default App;
