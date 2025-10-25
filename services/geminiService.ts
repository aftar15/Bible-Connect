import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import type { Book, Verse, CrossReference, ScienceFact } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export const getBibleBooks = async (): Promise<Book[]> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'List all the books of the Protestant Bible (Old and New Testaments) in canonical order. For each book, provide its name and the total number of chapters.',
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "The name of the Bible book." },
              chapters: { type: Type.INTEGER, description: "The total number of chapters in the book." },
            },
            required: ["name", "chapters"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("API returned an empty response. This might be due to content filtering.");
    }

    const jsonText = text.trim();
    return JSON.parse(jsonText);

  } catch (error) {
    console.error("Error fetching Bible books:", error);
    throw new Error("Failed to load the list of Bible books from the API.");
  }
};

export const getChapterVerses = async (book: string, chapter: number): Promise<Verse[]> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Provide the full text of ${book} chapter ${chapter}. List each verse separately.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              verse: { type: Type.INTEGER },
              text: { type: Type.STRING },
            },
          },
        },
      },
    });
    const text = response.text;
    if (!text) {
        throw new Error("API returned an empty response. This might be due to content filtering.");
    }
    const jsonText = text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error fetching chapter verses:", error);
    throw new Error("Failed to load verses for the selected chapter.");
  }
};

export const getCrossReferences = async (book: string, chapter: number, verse: number): Promise<CrossReference[]> => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `For ${book} ${chapter}:${verse}, provide 3-5 key cross-reference verses from other parts of the Bible that are doctrinally significant, especially considering Adventist theological perspectives. For each cross-reference, provide the verse reference, the full text of the verse, and a brief explanation of the connection.`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            verse: { type: Type.STRING, description: "e.g., John 3:16" },
                            text: { type: Type.STRING, description: "The full text of the cross-reference verse." },
                            explanation: { type: Type.STRING, description: "A brief explanation of the connection." }
                        },
                        required: ["verse", "text", "explanation"]
                    }
                }
            }
        });
        const text = response.text;
        if (!text) {
            throw new Error("API returned an empty response. This might be due to content filtering.");
        }
        const jsonText = text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error fetching cross-references:", error);
        throw new Error("Failed to load cross-references for the selected verse.");
    }
};


export const getScienceFact = async (): Promise<ScienceFact> => {
    try {
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: 'Provide one science-based fact that is mentioned or alluded to in the Bible. Ensure it is accurate and factual. Provide a title for the fact, the specific Bible verse, the text of the verse, and a clear scientific explanation.',
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        verse: { type: Type.STRING },
                        verseText: { type: Type.STRING },
                        scientificExplanation: { type: Type.STRING }
                    },
                    required: ["title", "verse", "verseText", "scientificExplanation"]
                }
            }
        });
        const text = response.text;
        if (!text) {
            throw new Error("API returned an empty response. This might be due to content filtering.");
        }
        const jsonText = text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error fetching science fact:", error);
        throw new Error("Failed to load a science fact.");
    }
};

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: `Create a visually stunning, high-quality image inspired by the following biblical theme or concept: ${prompt}. The style should be artistic and evocative.`,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '16:9',
            },
        });
        
        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
            throw new Error("No image was generated.");
        }

    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate image.");
    }
};