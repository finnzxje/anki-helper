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

        return data.cards;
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
};
