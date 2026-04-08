import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import {
    checkConnection,
    getDecks,
    ensureDeckExists,
    ensureModelExists,
    ensureClozeModelExists,
    ensureClozeTypingModelV2Exists,
    ensureCollocationModelExists,
    ensureVocabularyModelExists,
    storeMediaFile,
    addNotes,
    CardToAdd,
} from '../services/anki-connect.js';

const router = Router();

const DECK_NAME = 'TOEIC Reading';
const MODEL_NAME = 'TOEIC Helper';
const COLLOCATION_DECK = 'English Collocations';
const COLLOCATION_MODEL = 'Collocation Cloze Typing v4';
const VOCAB_DECK = 'English Vocabulary';
const VOCAB_MODEL = 'Vocabulary v1';

router.get('/status', async (_req: Request, res: Response): Promise<void> => {
    try {
        const connected = await checkConnection();
        res.json({ connected });
    } catch {
        res.json({ connected: false });
    }
});

router.post('/sync-styles', async (_req: Request, res: Response): Promise<void> => {
    try {
        await ensureModelExists(MODEL_NAME);
        await ensureClozeTypingModelV2Exists('Grammar Cloze Typing v2');
        await ensureCollocationModelExists(COLLOCATION_MODEL);
        await ensureVocabularyModelExists(VOCAB_MODEL);
        res.json({ success: true, message: 'Styles synced for all models.' });
    } catch (error: any) {
        console.error('Sync styles error:', error);
        res.status(500).json({
            error: error.message || 'Failed to sync styles. Is Anki running with AnkiConnect?',
        });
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
        const { cards, deckName, featureMode } = req.body as { cards: CardToAdd[]; deckName?: string; featureMode?: 'toeic' | 'grammar' | 'collocation' | 'vocabulary' };

        if (!cards || !Array.isArray(cards) || cards.length === 0) {
            res.status(400).json({ error: 'No cards to push.' });
            return;
        }

        let actualFeatureMode = featureMode;
        if (!actualFeatureMode && cards.length > 0) {
            // Fallback for older frontend scripts that didn't send featureMode
            if (cards[0].word !== undefined) {
                actualFeatureMode = 'vocabulary';
            } else if (cards[0].meaning !== undefined) {
                actualFeatureMode = 'collocation';
            } else if (cards[0].text !== undefined) {
                actualFeatureMode = 'grammar';
            } else {
                actualFeatureMode = 'toeic';
            }
        }

        const isCollocation = actualFeatureMode === 'collocation';
        const isVocabulary = actualFeatureMode === 'vocabulary';
        const targetDeck = isVocabulary ? VOCAB_DECK : isCollocation ? COLLOCATION_DECK : (deckName || DECK_NAME);
        const targetModel = isVocabulary ? VOCAB_MODEL : isCollocation ? COLLOCATION_MODEL : (actualFeatureMode === 'grammar' ? 'Grammar Cloze Typing v2' : MODEL_NAME);

        // Ensure deck and model exist
        await ensureDeckExists(targetDeck);
        if (isVocabulary) {
            await ensureVocabularyModelExists(targetModel);

            // Store word and sentence audio files in Anki's media collection
            for (const card of cards) {
                if (card.wordAudio) {
                    const hash = crypto.createHash('md5').update(card.wordAudio).digest('hex').slice(0, 12);
                    const filename = `vocab_word_${hash}.wav`;
                    await storeMediaFile(filename, card.wordAudio);
                    card.wordAudioFilename = filename;
                }
                if (card.sentenceAudio) {
                    const hash = crypto.createHash('md5').update(card.sentenceAudio).digest('hex').slice(0, 12);
                    const filename = `vocab_sentence_${hash}.wav`;
                    await storeMediaFile(filename, card.sentenceAudio);
                    card.sentenceAudioFilename = filename;
                }
            }
        } else if (isCollocation) {
            await ensureCollocationModelExists(targetModel);

            // Store audio/image files in Anki's media collection
            for (const card of cards) {
                if (card.questionImages && card.questionImages.length > 0) {
                    let imgTags = '';
                    for (const img of card.questionImages) {
                        const hash = crypto.createHash('md5').update(img.base64).digest('hex').slice(0, 12);
                        const filename = `toeic_context_${hash}.${img.ext || 'png'}`;
                        await storeMediaFile(filename, img.base64);
                        img.filename = filename;
                        
                        imgTags += `<br><br><img src="${filename}">`;
                    }
                    card.text = (card.text || '') + imgTags;
                }
                
                if (card.collocationAudio) {
                    const hash = crypto.createHash('md5').update(card.collocationAudio).digest('hex').slice(0, 12);
                    const filename = `collocation_${hash}.wav`;
                    await storeMediaFile(filename, card.collocationAudio);
                    card.collocationAudioFilename = filename;
                }
                if (card.sentenceAudio) {
                    const hash = crypto.createHash('md5').update(card.sentenceAudio).digest('hex').slice(0, 12);
                    const filename = `sentence_${hash}.wav`;
                    await storeMediaFile(filename, card.sentenceAudio);
                    card.sentenceAudioFilename = filename;
                }
            }
        } else if (actualFeatureMode === 'grammar') {
            await ensureClozeTypingModelV2Exists(targetModel);
            
            for (const card of cards) {
                if (card.questionImages && card.questionImages.length > 0) {
                    let imgTags = '';
                    for (const img of card.questionImages) {
                        const hash = crypto.createHash('md5').update(img.base64).digest('hex').slice(0, 12);
                        const filename = `toeic_context_${hash}.${img.ext || 'png'}`;
                        await storeMediaFile(filename, img.base64);
                        img.filename = filename;
                        
                        imgTags += `<br><br><img src="${filename}">`;
                    }
                    card.text = (card.text || '') + imgTags;
                }
            }
        } else {
            await ensureModelExists(targetModel);
            
            for (const card of cards) {
                if (card.questionImages && card.questionImages.length > 0) {
                    let imgTags = '';
                    for (const img of card.questionImages) {
                        const hash = crypto.createHash('md5').update(img.base64).digest('hex').slice(0, 12);
                        const filename = `toeic_context_${hash}.${img.ext || 'png'}`;
                        await storeMediaFile(filename, img.base64);
                        img.filename = filename;
                        
                        imgTags += `<br><br><img src="${filename}">`;
                    }
                    card.context = (card.context || '') + imgTags;
                }
            }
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
