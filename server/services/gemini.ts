import { GoogleGenAI, Type } from '@google/genai';
import { TOEIC_CARD_GENERATION_PROMPT, CARD_RESPONSE_SCHEMA, GeneratedCard } from '../prompts.js';

let aiClient: GoogleGenAI | null = null;
let currentApiKey: string = '';

function getClient(apiKey: string): GoogleGenAI {
    if (!aiClient || apiKey !== currentApiKey) {
        aiClient = new GoogleGenAI({ apiKey });
        currentApiKey = apiKey;
    }
    return aiClient;
}

export interface GenerateCardsOptions {
    apiKey: string;
    model: string;
    text?: string;
    imageBase64?: string;
    imageMimeType?: string;
    partType: 'part5' | 'part6' | 'part7';
}

export async function generateCards(options: GenerateCardsOptions): Promise<GeneratedCard[]> {
    const { apiKey, model, text, imageBase64, imageMimeType, partType } = options;

    const ai = getClient(apiKey);

    const partLabel = partType === 'part5' ? 'Part 5 (Incomplete Sentences)'
        : partType === 'part6' ? 'Part 6 (Text Completion)'
            : 'Part 7 (Reading Comprehension)';

    const userMessage = `This is a TOEIC ${partLabel} question. Please analyze it and generate flashcards.

${text ? `Question/Passage:\n${text}` : 'See the attached image for the question.'}`;

    const contents: any[] = [];

    if (imageBase64) {
        contents.push({
            inlineData: {
                mimeType: imageMimeType || 'image/png',
                data: imageBase64,
            },
        });
    }

    contents.push({ text: userMessage });

    const response = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts: contents }],
        config: {
            systemInstruction: TOEIC_CARD_GENERATION_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: CARD_RESPONSE_SCHEMA,
        },
    });

    const responseText = response.text;
    if (!responseText) {
        throw new Error('Empty response from Gemini API');
    }

    const cards: GeneratedCard[] = JSON.parse(responseText);

    // Ensure part tag is included
    const partTag = `toeic::${partType}`;
    return cards.map(card => ({
        ...card,
        tags: card.tags.includes(partTag) ? card.tags : [...card.tags, partTag],
    }));
}

export async function listModels(apiKey: string): Promise<string[]> {
    // Return commonly used models since listing is not straightforward
    return [
        'gemini-3-flash-preview',
        'gemini-2.5-flash',
        'gemini-2.5-pro',
        'gemini-2.0-flash',
        'gemini-1.5-flash',
        'gemini-1.5-pro',
    ];
}
