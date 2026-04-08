// Main application logic

window.appState = {
    featureMode: 'toeic', // 'toeic', 'grammar', or 'collocation'
    selectedPart: 'part5',
    cards: [],
    imageFiles: [],
    ankiConnected: false,
};

// ===== INITIALIZATION =====

document.addEventListener('DOMContentLoaded', async () => {
    await loadSettings();
    initFeatureSelector();
    initPartSelector();
    initImageUpload();
    initGenerateButton();
    initPushButton();
    initSettingsModal();
    initCollocationPanel();
    checkAnkiConnection();

    // Periodically check Anki connection
    setInterval(checkAnkiConnection, 15000);
});

// ===== FEATURE SELECTOR =====

function initFeatureSelector() {
    const partSelectorEl = document.querySelector('.part-selector');
    const questionTextEl = document.getElementById('question-text');
    const imageUploadEl = document.getElementById('image-upload-area');
    const collocationInputEl = document.getElementById('collocation-input-group');
    const vocabularyInputEl = document.getElementById('vocabulary-input-group');

    document.querySelectorAll('.feature-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.feature-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            appState.featureMode = btn.dataset.feature;

            if (appState.featureMode === 'grammar') {
                partSelectorEl.style.display = 'none';
                imageUploadEl.hidden = false;
                collocationInputEl.hidden = true;
                vocabularyInputEl.hidden = true;
                questionTextEl.placeholder = 'Paste your English Grammar in Use questions here...\n\nExample:\n137.1 Complete each sentence using a verb from A + a word from B.\n3 It\'s a very busy airport. There are planes landing and ___ all the time.';
            } else if (appState.featureMode === 'collocation') {
                partSelectorEl.style.display = 'none';
                imageUploadEl.hidden = true;
                collocationInputEl.hidden = false;
                vocabularyInputEl.hidden = true;
                questionTextEl.placeholder = 'Enter the sentence containing the collocation...\n\nExample:\nThe manager needs to make a decision before Friday.';
                questionTextEl.rows = 4;
            } else if (appState.featureMode === 'vocabulary') {
                partSelectorEl.style.display = 'none';
                imageUploadEl.hidden = true;
                collocationInputEl.hidden = true;
                vocabularyInputEl.hidden = false;
                questionTextEl.placeholder = 'Enter the sentence containing the vocabulary word...\n\nExample:\nThe scientist conducted a comprehensive analysis of the data.';
                questionTextEl.rows = 4;
            } else {
                partSelectorEl.style.display = 'flex';
                imageUploadEl.hidden = false;
                collocationInputEl.hidden = true;
                vocabularyInputEl.hidden = true;
                questionTextEl.placeholder = 'Paste your TOEIC question here...\n\nExample:\nThe company\'s new policy requires all employees to ______ their timesheets by Friday.\n(A) submit\n(B) submits\n(C) submitted\n(D) submitting';
                questionTextEl.rows = 8;
            }
        });
    });
}

// ===== SETTINGS =====

async function loadSettings() {
    const config = await API.getConfig();

    const apiKey = localStorage.getItem('gemini_api_key') || '';
    // Use server's default model if no local preference saved yet
    const model = localStorage.getItem('gemini_model') || config.defaultModel || 'gemini-3-flash-preview';
    const deckName = localStorage.getItem('anki_deck_name') || 'TOEIC Reading';

    document.getElementById('api-key-input').value = apiKey;
    document.getElementById('model-select').value = model;
    document.getElementById('deck-name-input').value = deckName;

    // Only nag if neither the UI nor the server .env has a key
    if (!apiKey && !config.hasServerApiKey) {
        setTimeout(() => {
            UI.showToast('Please set your Gemini API key in Settings to get started.', 'info', 6000);
        }, 500);
    }
}

function saveSettings() {
    const apiKey = document.getElementById('api-key-input').value.trim();
    const model = document.getElementById('model-select').value;
    const deckName = document.getElementById('deck-name-input').value.trim() || 'TOEIC Reading';

    localStorage.setItem('gemini_api_key', apiKey);
    localStorage.setItem('gemini_model', model);
    localStorage.setItem('anki_deck_name', deckName);

    UI.showToast('Settings saved!', 'success');
}

// ===== PART SELECTOR =====

function initPartSelector() {
    document.querySelectorAll('.part-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.part-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            appState.selectedPart = btn.dataset.part;
        });
    });
}

// ===== IMAGE UPLOAD =====

function initImageUpload() {
    const uploadArea = document.getElementById('image-upload-area');
    const fileInput = document.getElementById('image-input');
    const placeholder = document.getElementById('upload-placeholder');
    const preview = document.getElementById('image-preview');
    const removeBtn = document.getElementById('remove-image');
    const addMoreBtn = document.getElementById('add-more-images');

    // Click placeholder to browse
    placeholder.addEventListener('click', () => fileInput.click());

    // "Add More" button re-opens the file dialog
    addMoreBtn.addEventListener('click', () => fileInput.click());

    // File selected
    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
            handleImageFiles(e.target.files);
        }
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleImageFiles(e.dataTransfer.files);
        }
    });

    // Remove image
    removeBtn.addEventListener('click', () => {
        appState.imageFiles = [];
        fileInput.value = '';
        placeholder.hidden = false;
        preview.hidden = true;
        document.getElementById('preview-container').innerHTML = '';
    });

    function handleImageFiles(files) {
        const previewContainer = document.getElementById('preview-container');
        let validFilesAdded = false;

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            if (!file.type.startsWith('image/')) {
                UI.showToast(`File ${file.name} is not an valid image and was skipped.`, 'error');
                continue;
            }
            
            appState.imageFiles.push(file);
            validFilesAdded = true;
            
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = document.createElement('img');
                img.src = e.target.result;
                img.alt = 'Uploaded question image';
                previewContainer.appendChild(img);
            };
            reader.readAsDataURL(file);
        }
        
        if (validFilesAdded) {
            placeholder.hidden = true;
            preview.hidden = false;
        }
    }
}

// ===== GENERATE =====

function initGenerateButton() {
    const btn = document.getElementById('generate-btn');

    btn.addEventListener('click', async () => {
        const text = document.getElementById('question-text').value.trim();
        const apiKey = localStorage.getItem('gemini_api_key') || '';
        const model = localStorage.getItem('gemini_model') || 'gemini-3-flash-preview';

        if (!text && appState.imageFiles.length === 0) {
            UI.showToast('Please provide a question (text or image).', 'error');
            return;
        }

        if (appState.featureMode === 'collocation') {
            const collocation = document.getElementById('collocation-input').value.trim();
            if (!collocation) {
                UI.showToast('Please enter the collocation.', 'error');
                return;
            }
        }

        if (appState.featureMode === 'vocabulary') {
            const vocabulary = document.getElementById('vocabulary-input').value.trim();
            if (!vocabulary) {
                UI.showToast('Please enter the vocabulary word.', 'error');
                return;
            }
        }

        const loadingText = appState.featureMode === 'collocation'
            ? 'Generating collocation card & TTS audio...'
            : appState.featureMode === 'vocabulary'
            ? 'Generating vocabulary cards & TTS audio...'
            : 'Analyzing question and generating cards...';
        UI.showLoading(loadingText);

        try {
            const formData = new FormData();
            formData.append('apiKey', apiKey);
            formData.append('model', model);
            formData.append('featureMode', appState.featureMode);
            if (appState.featureMode === 'toeic') {
                formData.append('partType', appState.selectedPart);
            }

            if (text) {
                formData.append('text', text);
            }

            if (appState.featureMode === 'collocation') {
                const collocation = document.getElementById('collocation-input').value.trim();
                formData.append('collocation', collocation);
            }

            if (appState.featureMode === 'vocabulary') {
                const vocabulary = document.getElementById('vocabulary-input').value.trim();
                formData.append('vocabulary', vocabulary);
            }

            if (appState.imageFiles && appState.imageFiles.length > 0) {
                appState.imageFiles.forEach(file => {
                    formData.append('images', file);
                });
            }

            const result = await API.generateCards(formData);
            const cards = result.cards;
            const collocations = result.detectedCollocations || [];

            appState.cards = cards;
            UI.renderCards(cards);
            UI.showToast(`Generated ${cards.length} card(s)!`, 'success');

            // If TOEIC mode and collocations were detected, show notification
            if (appState.featureMode === 'toeic' && collocations.length > 0) {
                setTimeout(() => {
                    UI.showToast(`🔗 ${collocations.length} collocation(s) detected and saved to your list!`, 'info', 5000);
                }, 800);
            }

        } catch (error) {
            UI.showToast(error.message, 'error', 6000);
        } finally {
            UI.hideLoading();
        }
    });
}

// ===== PUSH TO ANKI =====

function initPushButton() {
    const btn = document.getElementById('push-btn');

    btn.addEventListener('click', async () => {
        if (!appState.cards || appState.cards.length === 0) {
            UI.showToast('No cards to push.', 'error');
            return;
        }

        if (!appState.ankiConnected) {
            UI.showToast('Anki is not connected. Please open Anki with AnkiConnect.', 'error');
            return;
        }

        UI.showLoading('Pushing cards to Anki...');

        try {
            let deckName;
            if (appState.featureMode === 'collocation') {
                deckName = 'English Collocations';
            } else if (appState.featureMode === 'vocabulary') {
                deckName = 'English Vocabulary';
            } else if (appState.featureMode === 'grammar') {
                deckName = 'Grammar In Use';
            } else {
                deckName = localStorage.getItem('anki_deck_name') || 'TOEIC Reading';
            }

            const result = await API.pushToAnki(appState.cards, deckName, appState.featureMode);
            UI.showToast(result.message, 'success', 5000);
        } catch (error) {
            UI.showToast(error.message, 'error', 6000);
        } finally {
            UI.hideLoading();
        }
    });
}

// ===== SETTINGS MODAL =====

function initSettingsModal() {
    const modal = document.getElementById('settings-modal');
    const openBtn = document.getElementById('settings-btn');
    const closeBtn = document.getElementById('settings-close');
    const saveBtn = document.getElementById('settings-save');
    const syncBtn = document.getElementById('sync-styles-btn');
    const toggleBtn = document.getElementById('toggle-key-visibility');
    const keyInput = document.getElementById('api-key-input');

    openBtn.addEventListener('click', () => {
        modal.hidden = false;
    });

    closeBtn.addEventListener('click', () => {
        modal.hidden = true;
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.hidden = true;
        }
    });

    saveBtn.addEventListener('click', () => {
        saveSettings();
        modal.hidden = true;
    });

    syncBtn.addEventListener('click', async () => {
        await syncAnkiStyles();
    });

    toggleBtn.addEventListener('click', () => {
        keyInput.type = keyInput.type === 'password' ? 'text' : 'password';
    });

    // Escape key closes modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hidden) {
            modal.hidden = true;
        }
    });
}

// ===== ANKI CONNECTION =====

async function checkAnkiConnection() {
    const connected = await API.checkAnkiStatus();
    appState.ankiConnected = connected;
    UI.updateAnkiStatus(connected);
}

// ===== SYNC ANKI STYLES =====

async function syncAnkiStyles() {
    if (!appState.ankiConnected) {
        UI.showToast('Anki is not connected. Please open Anki with AnkiConnect.', 'error');
        return;
    }
    UI.showLoading('Syncing Anki card styles...');
    try {
        const res = await fetch('/api/anki/sync-styles', { method: 'POST' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Sync failed.');
        UI.showToast(data.message || 'Styles synced!', 'success');
    } catch (error) {
        UI.showToast(error.message, 'error', 6000);
    } finally {
        UI.hideLoading();
    }
}

// ===== COLLOCATION PANEL =====

function initCollocationPanel() {
    const openBtn = document.getElementById('collocations-btn');
    const panel = document.getElementById('collocation-panel');
    const overlay = document.getElementById('collocation-overlay');
    const closeBtn = document.getElementById('collocation-panel-close');
    const clearBtn = document.getElementById('collocation-clear-btn');

    openBtn.addEventListener('click', () => openCollocationPanel());
    closeBtn.addEventListener('click', () => closeCollocationPanel());
    overlay.addEventListener('click', () => closeCollocationPanel());

    clearBtn.addEventListener('click', async () => {
        if (!confirm('Clear all saved collocations? This cannot be undone.')) return;
        try {
            await API.clearCollocations();
            UI.showToast('All collocations cleared.', 'success');
            await renderCollocationPanel();
        } catch (error) {
            UI.showToast(error.message, 'error');
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel && !panel.classList.contains('panel-hidden')) {
            closeCollocationPanel();
        }
    });
}

async function openCollocationPanel() {
    const panel = document.getElementById('collocation-panel');
    const overlay = document.getElementById('collocation-overlay');
    panel.classList.remove('panel-hidden');
    overlay.hidden = false;
    await renderCollocationPanel();
}

function closeCollocationPanel() {
    const panel = document.getElementById('collocation-panel');
    const overlay = document.getElementById('collocation-overlay');
    panel.classList.add('panel-hidden');
    overlay.hidden = true;
}

async function renderCollocationPanel() {
    const list = document.getElementById('collocation-list');
    const emptyState = document.getElementById('collocation-empty');
    const counter = document.getElementById('collocation-count');

    list.innerHTML = '<div class="collocation-loading">Loading...</div>';

    const collocations = await API.getCollocations();
    counter.textContent = `(${collocations.length})`;

    if (collocations.length === 0) {
        list.innerHTML = '';
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;
    list.innerHTML = collocations.map(entry => `
        <div class="collocation-item">
            <div class="collocation-item-content">
                <div class="collocation-phrase">${escapeHtmlSimple(entry.phrase)}</div>
                <div class="collocation-meta">${formatDate(entry.addedAt)}</div>
            </div>
            <button class="collocation-delete-btn" title="Remove" data-phrase="${encodeURIComponent(entry.phrase)}">✕</button>
        </div>
    `).join('');

    list.querySelectorAll('.collocation-delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const phrase = decodeURIComponent(e.currentTarget.dataset.phrase);
            try {
                await API.deleteCollocation(phrase);
                await renderCollocationPanel();
            } catch (error) {
                UI.showToast(error.message, 'error');
            }
        });
    });
}

function escapeHtmlSimple(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function formatDate(iso) {
    try {
        return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
        return '';
    }
}
