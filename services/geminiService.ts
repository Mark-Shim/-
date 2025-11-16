import { GoogleGenAI, Modality, GenerateContentResponse, Type } from "@google/genai";
import type { ClothingItem, ImageState, AISuggestion } from '../types';
import { urlToBase64 } from '../utils/imageUtils';

// Create a new GoogleGenAI instance on demand to ensure the latest API key is used.
const getGoogleGenAI = () => {
  const API_KEY = process.env.API_KEY;
  if (!API_KEY) {
    throw new Error("API_KEY environment variable is not set");
  }
  return new GoogleGenAI({ apiKey: API_KEY });
};

export const generateAIWardrobeSuggestions = async (basePortraitImage: string, portraitMimeType: string, situation: string): Promise<AISuggestion[]> => {
    try {
        const ai = getGoogleGenAI();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    { inlineData: { data: basePortraitImage, mimeType: portraitMimeType } },
                    { text: `You are an expert fashion stylist. Your goal is to recommend the perfect outfit. First, carefully analyze the person in the image, paying close attention to their facial features, body shape, and overall physique. Then, consider the following situation provided by the user: '${situation}'. Based on both the person's physical attributes and the specified situation, suggest two complete and stylish outfits. These outfits should be flattering and appropriate for the context. Each outfit suggestion should have a catchy name (e.g., 'Confident Interview Attire' or 'Relaxed Beach Vibe'). For each outfit, provide a list of 2 to 3 complementary clothing items. For each individual item, provide a short name and a detailed, photorealistic image generation prompt for creating the item on a clean, white background. The response MUST be a valid JSON array of objects based on the provided schema. You must provide exactly two outfit suggestions in the array.` }
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING, description: "The name of the item or outfit." },
                            pieces: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        name: { type: Type.STRING, description: "Name of the individual piece." },
                                        imagePrompt: { type: Type.STRING, description: "Prompt to generate the piece's image." }
                                    },
                                    required: ["name", "imagePrompt"]
                                }
                            }
                        },
                        required: ["name", "pieces"]
                    }
                },
            },
        });

        const jsonStr = response.text.trim();
        const suggestions = JSON.parse(jsonStr);
        if (!Array.isArray(suggestions) || suggestions.length === 0) {
            throw new Error("AI did not return valid suggestions.");
        }
        return suggestions;
    } catch (error) {
        console.error('Error generating wardrobe suggestions:', error);
        throw new Error('Failed to generate AI wardrobe suggestions.');
    }
};

export const generateWardrobeItemImage = async (prompt: string): Promise<string> => {
    try {
        const ai = getGoogleGenAI();
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: '1:1',
            },
        });

        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/png;base64,${base64ImageBytes}`;
    } catch (error) {
        console.error('Error generating wardrobe item image:', error);
        throw new Error('Failed to generate wardrobe item image.');
    }
};

export const generateClothingItemName = async (base64ImageData: string, mimeType: string): Promise<string> => {
    try {
        const ai = getGoogleGenAI();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    { inlineData: { data: base64ImageData, mimeType: mimeType } },
                    { text: "Analyze this image of a clothing item. Provide a short, concise, and descriptive name for it in Korean, within 5 words. For example: '블루 스트라이프 티셔츠' or '클래식 가죽 자켓'. Only return the name as a plain text string, without any prefixes or extra formatting." }
                ]
            },
        });
        
        return response.text.trim();
    } catch (error) {
        console.error('Error generating clothing item name:', error);
        // Return an empty string or a default name on error, to be handled by the caller
        return "";
    }
};

export const generateStyledImage = async (
  basePortraitImage: string,
  portraitMimeType: string,
  item: ClothingItem,
  editMode: 'add' | 'replace',
  situation?: string
): Promise<ImageState> => {
  try {
    const ai = getGoogleGenAI();
    const getItemImage = async (item: ClothingItem): Promise<ImageState> => {
        if (item.src.startsWith('data:')) {
            const [header, data] = item.src.split(',');
            const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
            return { data, mimeType };
        } else {
            return urlToBase64(item.src);
        }
    };
    
    const itemImage = await getItemImage(item);

    const baseAddPrompt = `Critically important: The output image's dimensions and aspect ratio MUST EXACTLY MATCH the first input image (the portrait). DO NOT CROP, RESIZE, or alter the aspect ratio in any way. Your task is to take the clothing item (${item.name}) from the second image and realistically place it onto the person in the first image. Ensure the fit, lighting, and shadows are natural for a photorealistic result. The final image must be a seamless composition that preserves the original portrait's framing and size.`;
    const baseReplacePrompt = `Critically important: The output image's dimensions and aspect ratio MUST EXACTLY MATCH the first input image (the portrait). DO NOT CROP, RESIZE, or alter the aspect ratio in any way. Your task is to take the clothing item (${item.name}) from the second image and have the person in the first image wear it. This should REPLACE any similar clothing they are currently wearing. For example, if they are wearing a jacket, and the new item is also a jacket, replace the old one with the new one. If the new item is a shirt, replace their existing shirt. The result must be photorealistic and seamless, preserving the original background, lighting, and person's pose.`;
    
    let prompt = editMode === 'replace' ? baseReplacePrompt : baseAddPrompt;

    if (situation) {
        prompt += ` In addition, completely change the background of the image to a new, photorealistic scene that perfectly matches this situation: '${situation}'. The person and their new clothing should be seamlessly integrated into this new background, with matching lighting and atmosphere.`;
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      // FIX: Use the recommended model name for image generation/editing.
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: basePortraitImage,
              mimeType: portraitMimeType,
            },
          },
          {
            inlineData: {
              data: itemImage.data,
              mimeType: itemImage.mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        // FIX: According to the guidelines, only Modality.IMAGE should be used for image editing.
        responseModalities: [Modality.IMAGE],
      },
    });

    const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

    if (imagePart && imagePart.inlineData && imagePart.inlineData.data) {
      return {
          data: imagePart.inlineData.data,
          mimeType: imagePart.inlineData.mimeType,
      };
    } else {
      console.error("API response did not contain an image.", response);
      const textResponse = response.text ? `Model response: ${response.text}` : 'No text response from model.';
      throw new Error(`Could not generate image. ${textResponse}`);
    }
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error('Failed to generate the styled image. Please try again.');
  }
};
