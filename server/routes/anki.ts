import { Router, Request, Response } from 'express';
import {
    checkConnection,
    getDecks,
    ensureDeckExists,
    ensureModelExists,
    ensureClozeModelExists,
    ensureClozeTypingModelV2Exists,
    addNotes,
    CardToAdd,
} from '../services/anki-connect.js';

const router = Router();

const DECK_NAME = 'TOEIC Reading';
const MODEL_NAME = 'TOEIC Helper';

router.get('/status', async (_req: Request, res: Response): Promise<void> => {
    try {
        const connected = await checkConnection();
        res.json({ connected });
    } catch {
        res.json({ connected: false });
    }
});

router.get('/decks', async (_req: Request, res: Response): Promise<void> => {
    try {
        const decks = await getDecks();
        res.json({ decks });
    } catch (error: any) {
        res.status(500).json({ error: 'Failed to fetch decks. Is Anki running with AnkiConnect?' });
    }
});

router.post('/push', async (req: Request, res: Response): Promise<void> => {
    try {
        const { cards, deckName, featureMode } = req.body as { cards: CardToAdd[]; deckName?: string; featureMode?: 'toeic' | 'grammar' };

        if (!cards || !Array.isArray(cards) || cards.length === 0) {
            res.status(400).json({ error: 'No cards to push.' });
            return;
        }

        let actualFeatureMode = featureMode;
        if (!actualFeatureMode && cards.length > 0) {
            // Fallback for older frontend scripts that didn't send featureMode
            actualFeatureMode = cards[0].text !== undefined ? 'grammar' : 'toeic';
        }

        const targetDeck = deckName || DECK_NAME;
        const targetModel = actualFeatureMode === 'grammar' ? 'Grammar Cloze Typing v2' : MODEL_NAME;

        // Ensure deck and model exist
        await ensureDeckExists(targetDeck);
        if (actualFeatureMode === 'grammar') {
            await ensureClozeTypingModelV2Exists(targetModel);
        } else {
            await ensureModelExists(targetModel);
        }

        // Add notes
        const noteIds = await addNotes(targetDeck, targetModel, cards);

        const added = noteIds.filter((id: number | null) => id !== null).length;
        const duplicates = noteIds.filter((id: number | null) => id === null).length;

        res.json({
            success: true,
            added,
            duplicates,
            total: cards.length,
            message: `Added ${added} card(s) to "${targetDeck}"${duplicates > 0 ? ` (${duplicates} duplicate(s) skipped)` : ''}.`,
        });
    } catch (error: any) {
        console.error('Anki push error:', error);
        res.status(500).json({
            error: error.message || 'Failed to push cards to Anki. Is Anki running with AnkiConnect?',
        });
    }
});

export default router;
