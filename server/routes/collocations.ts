import { Router, Request, Response } from 'express';
import {
    getCollocations,
    removeCollocation,
    clearCollocations,
} from '../services/collocation-store.js';

const router = Router();

// GET /api/collocations — return the full list
router.get('/', (_req: Request, res: Response): void => {
    const collocations = getCollocations();
    res.json({ collocations });
});

// DELETE /api/collocations — clear all (requires { confirmClear: true } in body)
router.delete('/', (req: Request, res: Response): void => {
    if (!req.body || req.body.confirmClear !== true) {
        res.status(400).json({ error: 'Send { "confirmClear": true } to clear all collocations.' });
        return;
    }
    clearCollocations();
    res.json({ success: true, message: 'All collocations cleared.' });
});

// DELETE /api/collocations/:phrase — remove a single entry
router.delete('/:phrase', (req: Request, res: Response): void => {
    const phrase = decodeURIComponent(String(req.params.phrase));
    const removed = removeCollocation(phrase);
    if (removed) {
        res.json({ success: true });
    } else {
        res.status(404).json({ error: `Collocation "${phrase}" not found.` });
    }
});

export default router;
