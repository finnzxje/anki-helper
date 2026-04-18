import { GoogleGenAI, Type } from "@google/genai";
import {
  TOEIC_CARD_GENERATION_PROMPT,
  CARD_RESPONSE_SCHEMA,
  GRAMMAR_CLOZE_PROMPT,
  CLOZE_CARD_RESPONSE_SCHEMA,
  COLLOCATION_PROMPT,
  COLLOCATION_CARD_RESPONSE_SCHEMA,
  VOCABULARY_PROMPT,
  VOCABULARY_CARD_RESPONSE_SCHEMA,
  GeneratedCard,
} from "../prompts.js";

let aiClient: GoogleGenAI | null = null;
let currentApiKey: string = "";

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
  images?: { base64: string; mimeType: string }[];
  partType?: "part5" | "part6" | "part7";
  featureMode: "toeic" | "grammar" | "collocation" | "vocabulary";
  collocation?: string;
  vocabulary?: string;
}

export interface GenerateCardsResult {
  cards: GeneratedCard[];
  detectedCollocations?: string[];
}

export async function generateCards(
  options: GenerateCardsOptions,
): Promise<GenerateCardsResult> {
  const { apiKey, model, text, images, partType } = options;

  const ai = getClient(apiKey);

  const isGrammar = options.featureMode === "grammar";
  const isCollocation = options.featureMode === "collocation";
  const isVocabulary = options.featureMode === "vocabulary";

  let systemPrompt: string;
  let responseSchema: any;
  let userMessage: string;

  if (isVocabulary) {
    systemPrompt = VOCABULARY_PROMPT;
    responseSchema = VOCABULARY_CARD_RESPONSE_SCHEMA;
    userMessage = `Sentence: "${text}"\nVocabulary: "${options.vocabulary}"`;
  } else if (isCollocation) {
    systemPrompt = COLLOCATION_PROMPT;
    responseSchema = COLLOCATION_CARD_RESPONSE_SCHEMA;
    userMessage = `Sentence: "${text}"\nCollocation: "${options.collocation}"`;
  } else if (isGrammar) {
    systemPrompt = GRAMMAR_CLOZE_PROMPT;
    responseSchema = CLOZE_CARD_RESPONSE_SCHEMA;
    userMessage = `This is an English Grammar in Use exercise. Please analyze it and generate Cloze flashcards.\n\n${text ? `Exercise:\n${text}` : "See the attached image for the exercise."}`;
  } else {
    systemPrompt = TOEIC_CARD_GENERATION_PROMPT;
    responseSchema = CARD_RESPONSE_SCHEMA;
    const partLabel =
      partType === "part5"
        ? "Part 5 (Incomplete Sentences)"
        : partType === "part6"
          ? "Part 6 (Text Completion)"
          : "Part 7 (Reading Comprehension)";
    userMessage = `This is a TOEIC ${partLabel} question. Please analyze it and generate flashcards.\n\n${text ? `Question/Passage:\n${text}` : "See the attached image for the question."}`;
  }

  const contents: any[] = [];

  if (images && images.length > 0) {
    for (const img of images) {
      contents.push({
        inlineData: {
          mimeType: img.mimeType || "image/png",
          data: img.base64,
        },
      });
    }
  }

  contents.push({ text: userMessage });

  const response = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts: contents }],
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema,
    },
  });

  const responseText = response.text;

  console.log(responseText);
  if (!responseText) {
    throw new Error("Empty response from Gemini API");
  }

  if (isVocabulary) {
    const parsed = JSON.parse(responseText) as GeneratedCard;
    const vocabTag = "vocabulary";
    const taggedCard: GeneratedCard = {
      ...parsed,
      tags: parsed.tags.includes(vocabTag) ? parsed.tags : [...parsed.tags, vocabTag],
    };
    return { cards: [taggedCard] };
  }

  if (isCollocation) {
    const cards: GeneratedCard[] = JSON.parse(responseText);
    const collocationTag = "collocation";
    return {
      cards: cards.map((card) => ({
        ...card,
        tags: card.tags.includes(collocationTag)
          ? card.tags
          : [...card.tags, collocationTag],
      })),
    };
  }

  if (isGrammar) {
    const cards: GeneratedCard[] = JSON.parse(responseText);
    const grammarTag = `grammar_in_use`;
    return {
      cards: cards.map((card) => ({
        ...card,
        tags: card.tags.includes(grammarTag)
          ? card.tags
          : [...card.tags, grammarTag],
      })),
    };
  }

  // TOEIC mode — response is now { cards, detectedCollocations }
  const parsed = JSON.parse(responseText) as {
    cards: GeneratedCard[];
    detectedCollocations?: string[];
  };
  const partTag = `toeic::${partType}`;
  return {
    cards: parsed.cards.map((card) => ({
      ...card,
      tags: card.tags.includes(partTag) ? card.tags : [...card.tags, partTag],
    })),
    detectedCollocations: parsed.detectedCollocations ?? [],
  };
}

export async function listModels(apiKey: string): Promise<string[]> {
  // Return commonly used models since listing is not straightforward
  return [
    "gemini-3.1-pro-preview",
    "gemini-3.1-flash-lite-preview",
    "gemini-3-flash-preview",
    "gemini-2.5-flash",
    "gemini-2.5-pro",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
  ];
}
