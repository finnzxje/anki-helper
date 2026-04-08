import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Store data in <project_root>/data/collocations.json
const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const STORE_FILE = path.join(DATA_DIR, 'collocations.json');

export interface CollocationEntry {
    phrase: string;
    addedAt: string;
}

interface StoreData {
    collocations: CollocationEntry[];
}

function ensureDataDir(): void {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
}

function readStore(): StoreData {
    ensureDataDir();
    if (!fs.existsSync(STORE_FILE)) {
        return { collocations: [] };
    }
    try {
        const raw = fs.readFileSync(STORE_FILE, 'utf-8');
        return JSON.parse(raw) as StoreData;
    } catch {
        return { collocations: [] };
    }
}

function writeStore(data: StoreData): void {
    ensureDataDir();
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function getCollocations(): CollocationEntry[] {
    return readStore().collocations;
}

/**
 * Add new collocations to the store, deduplicating by phrase (case-insensitive).
 * Returns the number of new entries actually added.
 */
export function addCollocations(phrases: string[]): number {
    const store = readStore();
    const existing = new Set(store.collocations.map(c => c.phrase.toLowerCase()));
    let addedCount = 0;

    for (const phrase of phrases) {
        const trimmed = phrase.trim();
        if (!trimmed) continue;
        if (existing.has(trimmed.toLowerCase())) continue;

        store.collocations.push({
            phrase: trimmed,
            addedAt: new Date().toISOString(),
        });
        existing.add(trimmed.toLowerCase());
        addedCount++;
    }

    if (addedCount > 0) {
        writeStore(store);
    }

    return addedCount;
}

/**
 * Remove a single collocation by phrase (case-insensitive match).
 */
export function removeCollocation(phrase: string): boolean {
    const store = readStore();
    const lower = phrase.toLowerCase();
    const before = store.collocations.length;
    store.collocations = store.collocations.filter(c => c.phrase.toLowerCase() !== lower);
    if (store.collocations.length !== before) {
        writeStore(store);
        return true;
    }
    return false;
}

/**
 * Clear the entire collocation list.
 */
export function clearCollocations(): void {
    writeStore({ collocations: [] });
}
