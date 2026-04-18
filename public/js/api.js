// API client for backend communication

const API = {
    async getConfig() {
        try {
            const response = await fetch('/api/config');
            return await response.json();
        } catch {
            return { hasServerApiKey: false, defaultModel: 'gemini-3-flash-preview' };
        }
    },

    async generateCards(formData) {
        const response = await fetch('/api/generate', {
            method: 'POST',
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to generate cards');
        }

        // Return full object so callers can access detectedCollocations too
        return { cards: data.cards || [], detectedCollocations: data.detectedCollocations || [] };
    },

    async pushToAnki(cards, deckName, featureMode) {
        const response = await fetch('/api/anki/push', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cards, deckName, featureMode }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to push cards to Anki');
        }

        return data;
    },

    async checkAnkiStatus() {
        try {
            const response = await fetch('/api/anki/status');
            const data = await response.json();
            return data.connected;
        } catch {
            return false;
        }
    },

    async getDecks() {
        try {
            const response = await fetch('/api/anki/decks');
            const data = await response.json();
            return data.decks || [];
        } catch {
            return [];
        }
    },

    async getCollocations() {
        try {
            const response = await fetch('/api/collocations');
            const data = await response.json();
            return data.collocations || [];
        } catch {
            return [];
        }
    },

    async deleteCollocation(phrase) {
        const response = await fetch(`/api/collocations/${encodeURIComponent(phrase)}`, {
            method: 'DELETE',
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to delete collocation');
        return data;
    },

    async clearCollocations() {
        const response = await fetch('/api/collocations', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ confirmClear: true }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to clear collocations');
        return data;
    },
};
