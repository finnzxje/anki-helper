import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import generateRouter from './routes/generate.js';
import ankiRouter from './routes/anki.js';
import collocationsRouter from './routes/collocations.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from public/
app.use(express.static(path.join(__dirname, '..', 'public')));

// API routes
app.use('/api/generate', generateRouter);
app.use('/api/anki', ankiRouter);
app.use('/api/collocations', collocationsRouter);

// Expose server config to frontend (no secrets)
app.get('/api/config', (_req, res) => {
    res.json({
        hasServerApiKey: !!process.env.GEMINI_API_KEY,
        defaultModel: process.env.GEMINI_MODEL || 'gemini-3-flash-preview',
    });
});

// Fallback to index.html for SPA
app.get('{*path}', (_req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Anki TOEIC Helper running at http://localhost:${PORT}`);
    console.log(`📋 Make sure Anki is running with AnkiConnect installed`);
});
