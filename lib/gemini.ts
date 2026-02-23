import { GoogleGenAI, Type } from '@google/genai';

export const analyzeRoomImage = async (base64Image: string, mimeType: string) => {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) throw new Error('Gemini API key is missing');

  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image,
            mimeType,
          },
        },
        {
          text: 'Analyze this image of a room and identify all the items that would need to be packed or moved. For each item, provide a name, quantity, estimated size (Small, Medium, Large, Extra Large), estimated volume in cubic feet, whether it is fragile, and whether it likely needs disassembly.',
        },
      ],
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: {
              type: Type.STRING,
              description: 'The name of the item.',
            },
            quantity: {
              type: Type.INTEGER,
              description: 'The number of these items.',
            },
            size: {
              type: Type.STRING,
              description: 'The size category: Small, Medium, Large, Extra Large.',
            },
            volumeCubicFt: {
              type: Type.NUMBER,
              description: 'Estimated volume in cubic feet.',
            },
            fragile: {
              type: Type.BOOLEAN,
              description: 'Whether the item is fragile.',
            },
            needsDisassembly: {
              type: Type.BOOLEAN,
              description: 'Whether the item likely needs disassembly.',
            },
          },
          required: ['name', 'quantity', 'size', 'volumeCubicFt', 'fragile', 'needsDisassembly'],
        },
      },
    },
  });

  if (!response.text) {
    throw new Error('Failed to analyze image');
  }

  return JSON.parse(response.text);
};
