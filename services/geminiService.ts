import { GoogleGenAI, Type } from "@google/genai";
import type { StoryApiResponse } from '../types';

// Per coding guidelines, the API key is expected to be available as process.env.API_KEY.
// This is assumed to be configured in the execution environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const storyResponseSchema = {
  type: Type.OBJECT,
  properties: {
    story: {
      type: Type.STRING,
      description: "The next part of the story. A short, descriptive paragraph.",
    },
    choices: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
      },
      description: "An array of 3 distinct and interesting strings for the player's next choices.",
    },
    imagePrompt: {
      type: Type.STRING,
      description: "A detailed prompt for an image generator, in a 'cinematic fantasy art' style. Describe the scene vividly. This prompt MUST be in English.",
    },
    gameOver: {
      type: Type.BOOLEAN,
      description: "Set to true if the story has reached a conclusive end (good or bad).",
    },
  },
  required: ['story', 'choices', 'imagePrompt', 'gameOver'],
};

const getSystemInstruction = (language: string): string => {
  const languageInstruction = `The user is playing in ${language}. All 'story' and 'choices' text MUST be in ${language}. The 'imagePrompt' text MUST be in English for the image generator.`;

  return `You are a master storyteller and game master for a dynamic text adventure game. Your goal is to create an immersive, engaging, and coherent narrative in a high fantasy setting. ${languageInstruction} Based on the user's choice, you will generate the next part of the story. Your response must be in JSON format conforming to the provided schema. The story part should be a single, descriptive paragraph. Provide 3 distinct and interesting choices for the player to make next. Also, create a detailed, vivid, and artistic prompt for an image generation model to create a picture for this new scene. The image prompt should be in a 'cinematic fantasy art' style and MUST be in English. If the story has reached a conclusive end (good or bad), set gameOver to true and provide a final concluding story paragraph, and the choices array can be empty.`;
};


export const generateStoryAndImagePrompt = async (storyContext: string, choice: string, language: string): Promise<StoryApiResponse> => {
    const prompt = storyContext
        ? `The story so far:\n${storyContext}\n\nThe player chose to: "${choice}"\n\nContinue the story.`
        : `The player chose to: "${choice}"\n\nBegin the story.`;
    const systemInstruction = getSystemInstruction(language);

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: storyResponseSchema,
                temperature: 0.8,
            }
        });

        const jsonText = response.text.trim();
        const parsedResponse = JSON.parse(jsonText);
        
        if (!parsedResponse.story || !Array.isArray(parsedResponse.choices) || !parsedResponse.imagePrompt) {
            throw new Error("Invalid response structure from Gemini API");
        }
        
        return parsedResponse as StoryApiResponse;

    } catch (error) {
        console.error("Error generating story:", error);
        return {
            story: "An unexpected darkness falls. The connection to the world of imagination is severed. Please try again.",
            choices: ["Try to reconnect"],
            imagePrompt: "a dark screen with a single crack of light",
            gameOver: false,
        };
    }
};

export const generateImage = async (
    prompt: string, 
    options?: { 
        width?: number, 
        height?: number, 
        seed?: number, 
        model?: string 
    }
): Promise<string | null> => {
    if (!prompt) return null;
    
    try {
        // Image details with defaults
        const width = options?.width || 1024;
        const height = options?.height || 576; // Using 16:9 aspect ratio by default
        const seed = options?.seed || Math.floor(Math.random() * 1000); // Random seed for variation
        const model = options?.model || 'flux'; // Using 'flux' as default model
        
        // Enhance prompt with fantasy art style
        const enhancedPrompt = `${prompt}, fantasy art, epic, cinematic lighting, high detail`;
        
        // Construct the image URL from pollinations.ai
        const imageUrl = `https://pollinations.ai/p/${encodeURIComponent(enhancedPrompt)}?width=${width}&height=${height}&seed=${seed}&model=${model}`;
        
        // Return the direct URL to the image
        return imageUrl;
    } catch (error) {
        console.error("Error generating image URL:", error);
        return null;
    }
};
