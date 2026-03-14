import { GoogleGenAI } from "@google/genai";
import wav from "wav";

let aiClient: GoogleGenAI | null = null;
let currentApiKey: string = "";

function getClient(apiKey: string): GoogleGenAI {
    if (!aiClient || apiKey !== currentApiKey) {
        aiClient = new GoogleGenAI({ apiKey });
        currentApiKey = apiKey;
    }
    return aiClient;
}

/**
 * Generate TTS audio using Gemini's gemini-2.5-flash-preview-tts model.
 * Returns a base64-encoded WAV file.
 */
export async function generateTTSAudio(
    apiKey: string,
    text: string,
    voiceName: string = "Kore",
): Promise<string> {
    const ai = getClient(apiKey);

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say: ${text}` }] }],
        config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: {
                        voiceName,
                    },
                },
            },
        },
    });

    const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inlineData?.data) {
        throw new Error("No audio data returned from TTS model");
    }

    // The response is raw PCM data (24kHz, 16-bit, mono) encoded as base64
    const pcmBuffer = Buffer.from(inlineData.data, "base64");

    // Encode PCM to WAV format
    const wavBase64 = await encodeToWav(pcmBuffer);
    return wavBase64;
}

/**
 * Encode raw PCM data to WAV format and return as base64.
 */
function encodeToWav(
    pcmData: Buffer,
    channels: number = 1,
    sampleRate: number = 24000,
    bitDepth: number = 16,
): Promise<string> {
    return new Promise((resolve, reject) => {
        const chunks: Buffer[] = [];

        const writer = new wav.Writer({
            channels,
            sampleRate,
            bitDepth,
        });

        writer.on("data", (chunk: Buffer) => {
            chunks.push(chunk);
        });

        writer.on("end", () => {
            const wavBuffer = Buffer.concat(chunks);
            resolve(wavBuffer.toString("base64"));
        });

        writer.on("error", reject);

        writer.write(pcmData);
        writer.end();
    });
}
