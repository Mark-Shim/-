export interface ClothingItem {
  id: number;
  name: string;
  src: string; // Can be a URL, a base64 data URI, or 'error'
  type: 'hat' | 'glasses' | 'jacket' | 'accessory' | 'generated';
}

export interface ImageState {
  data: string;
  mimeType: string;
}

// Represents a single piece of clothing as described by the AI
export interface AIGeneratedPiece {
  name: string;
  imagePrompt: string;
}

// Represents a full suggestion from the AI, which can be a single item or a full outfit
export interface AISuggestion {
  name: string; // e.g., "Classic Denim Jacket" or "Bohemian Summer Set"
  pieces: AIGeneratedPiece[];
}


export interface TranslationSet {
  title: string;
  description: string;
  
  aiWardrobeTitle: string;
  aiWardrobeDescription: string;
  aiWardrobeUploadPrompt: string;
  aiWardrobeInputPrompt: string;
  aiWardrobePromptPlaceholder: string;
  aiWardrobeGenerateButton: string;
  
  userWardrobeTitle: string;
  userWardrobeDescription: string;
  
  uploadTitle: string;
  uploadSubtitle: string;
  uploadHint: string;
  
  styling: string;
  generating: string;
  addingItem: string;
  
  newPhoto: string;
  download: string;
  
  tryOnMode: string;
  add: string;
  replace: string;
  
  errorTitle: string;
  errorUpload: string;
  errorUrl: string;
  errorPortraitFirst: string;
  errorGenerate: string;
  errorGenerateFailed: string;
  errorWardrobe: string;
  errorGenerationFailedShort: string;

  instructionDrag: string;
  helpButtonText: string;
  helpTitle: string;
  helpStep1: string;
  helpStep2: string;
  helpStep3: string;
  helpStep4: string;
  helpClose: string;
  
  // New help modal fields
  helpOverviewTitle: string;
  helpOverviewText: string;
  helpFeaturesTitle: string;
  helpFeature1: string;
  helpFeature2: string;
  helpFeature3: string;
  helpFeature4: string;
  helpHowToTitle: string;

  // Camera Modal
  takePhoto: string;
  cameraTitle: string;
  capture: string;
  retake: string;
  usePhoto: string;
  cameraError: string;
}