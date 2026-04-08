import { Router, Request, Response } from "express";
import multer from "multer";
import { generateCards, GenerateCardsOptions } from "../services/gemini.js";
import { generateTTSAudio } from "../services/tts.js";
import { addCollocations } from "../services/collocation-store.js";

/**
 * Generate a first-letter hint from a collocation.
 * e.g. "make a decision" → "m___ a d_______"
 * Words ≤ 2 chars are shown fully.
 */
function generateHint(collocation: string): string {
  return collocation
    .split(" ")
    .map((word) => {
      if (word.length <= 2) return word;
      return word[0] + "_".repeat(word.length - 1);
    })
    .join(" ");
}

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

router.post(
  "/",
  upload.array("images", 5),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        text,
        partType,
        model,
        apiKey: bodyApiKey,
        featureMode,
        collocation,
        vocabulary,
      } = req.body;
      const apiKey = bodyApiKey || process.env.GEMINI_API_KEY;

      if (!apiKey) {
        res.status(400).json({
          error:
            "API key is required. Set it in Settings or in .env as GEMINI_API_KEY.",
        });
        return;
      }

      const files = req.files as Express.Multer.File[];
      if (!text && (!files || files.length === 0)) {
        res
          .status(400)
          .json({ error: "Please provide either text or an image." });
        return;
      }

      if (
        featureMode === "toeic" &&
        (!partType || !["part5", "part6", "part7"].includes(partType))
      ) {
        res
          .status(400)
          .json({ error: "Please select a valid TOEIC part (5, 6, or 7)." });
        return;
      }

      if (featureMode === "collocation" && !collocation) {
        res.status(400).json({ error: "Please provide the collocation." });
        return;
      }

      if (featureMode === "vocabulary" && !vocabulary) {
        res.status(400).json({ error: "Please provide the vocabulary word." });
        return;
      }

      const options: GenerateCardsOptions = {
        apiKey,
        model: model || process.env.GEMINI_MODEL || "gemini-3-flash-preview",
        text: text || undefined,
        partType: partType as "part5" | "part6" | "part7",
        featureMode:
          featureMode === "grammar"
            ? "grammar"
            : featureMode === "collocation"
              ? "collocation"
              : featureMode === "vocabulary"
                ? "vocabulary"
                : "toeic",
        collocation: collocation || undefined,
        vocabulary: vocabulary || undefined,
      };
      console.log(model);

      if (files && files.length > 0) {
        options.images = files.map((file) => ({
          base64: file.buffer.toString("base64"),
          mimeType: file.mimetype,
        }));
      }

      const result = await generateCards(options);
      const cards = result.cards;
      const detectedCollocations = result.detectedCollocations ?? [];

      // Persist detected collocations from TOEIC Reading sessions
      if (featureMode === "toeic" && detectedCollocations.length > 0) {
        addCollocations(detectedCollocations);
      }

      // If images were used for generation, attach them to the generated cards
      // so they can be pushed to Anki's media collection.
      if (options.images && options.images.length > 0) {
        const imageMetadata = options.images.map((img) => ({
          base64: img.base64,
          ext: img.mimeType.split("/")[1] || "png",
        }));

        for (const card of cards) {
          (card as any).questionImages = imageMetadata;
        }
      }

      // For vocabulary mode, generate TTS audio for the word and sentence
      if (featureMode === "vocabulary" && cards.length > 0) {
        try {
          const [wordAudio, sentenceAudio] = await Promise.all([
            generateTTSAudio(apiKey, vocabulary),
            generateTTSAudio(apiKey, text),
          ]);

          for (const card of cards) {
            card.wordAudio = wordAudio;
            card.sentenceAudio = sentenceAudio;
          }
        } catch (ttsError: any) {
          console.error("TTS generation error (non-fatal):", ttsError.message);
        }
      }

      // For collocation mode, generate TTS audio for each card
      if (featureMode === "collocation" && cards.length > 0) {
        try {
          const [collocationAudio, sentenceAudio] = await Promise.all([
            generateTTSAudio(apiKey, collocation),
            generateTTSAudio(apiKey, text),
          ]);

          // Attach audio to all cards (typically just 1 card)
          for (const card of cards) {
            card.collocationAudio = collocationAudio;
            card.sentenceAudio = sentenceAudio;
          }
        } catch (ttsError: any) {
          console.error("TTS generation error (non-fatal):", ttsError.message);
          // Don't fail the whole request if TTS fails — card is still usable
        }

        // Auto-generate first-letter hint from the collocation
        const hint = generateHint(collocation);
        for (const card of cards) {
          card.hint = hint;
        }
      }

      res.json({ cards, detectedCollocations });
    } catch (error: any) {
      console.error("Card generation error:", error);
      res.status(500).json({
        error:
          error.message ||
          "Failed to generate cards. Please check your API key and try again.",
      });
    }
  },
);

export default router;
