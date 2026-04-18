// UI rendering helpers

const UI = {
  showToast(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  showLoading(text = 'Generating cards...') {
    const overlay = document.getElementById('loading-overlay');
    document.getElementById('loading-text').textContent = text;
    overlay.hidden = false;
  },

  hideLoading() {
    document.getElementById('loading-overlay').hidden = true;
  },

  updateAnkiStatus(connected) {
    const badge = document.getElementById('anki-status');
    badge.className = `status-badge ${connected ? 'connected' : 'disconnected'}`;
    badge.querySelector('.status-text').textContent = connected ? 'Anki Connected' : 'Anki Offline';
  },

  getTagClass(tag) {
    if (tag.includes('vocab')) return 'tag-vocab';
    if (tag.includes('grammar')) return 'tag-grammar';
    if (tag.includes('pattern')) return 'tag-pattern';
    if (tag.includes('comprehension')) return 'tag-comprehension';
    if (tag.includes('collocation')) return 'tag-collocation';
    if (tag.includes('part')) return 'tag-part';
    return 'tag-part';
  },

  getTagLabel(tag) {
    const parts = tag.split('::');
    return parts[parts.length - 1];
  },

  renderCard(card, index) {
    const tagsHtml = card.tags
      .map(tag => `<span class="tag ${this.getTagClass(tag)}">${this.getTagLabel(tag)}</span>`)
      .join('');

    const isCollocation = !!card.meaning && !card.word;
    const isVocabulary = !!card.word;
    const isCloze = !!card.text;

    let cardBodyHtml = '';
    if (isVocabulary) {
      // Audio controls
      let audioHtml = '';
      if (card.wordAudio || card.sentenceAudio) {
        audioHtml = '<div class="audio-controls">';
        if (card.wordAudio) {
          audioHtml += `
            <button class="audio-btn" data-audio="${card.wordAudio}" title="Play word audio">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              🔊 Word
            </button>`;
        }
        if (card.sentenceAudio) {
          audioHtml += `
            <button class="audio-btn" data-audio="${card.sentenceAudio}" title="Play sentence audio">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              🔊 Sentence
            </button>`;
        }
        audioHtml += '</div>';
      }

      cardBodyHtml = `
          <div class="card-field card-field-text">
            <div class="card-field-label">📝 Sentence (word highlighted)</div>
            <div class="card-field-value vocab-sentence-preview">${card.sentence || ''}</div>
          </div>
          <div class="card-field">
            <div class="card-field-label">📚 Word</div>
            <div class="card-field-value" contenteditable="true" data-field="word" data-index="${index}">${this.escapeHtml(card.word || '')}</div>
          </div>
          <div class="card-field">
            <div class="card-field-label">🏷️ Part of Speech</div>
            <div class="card-field-value" contenteditable="true" data-field="partOfSpeech" data-index="${index}">${this.escapeHtml(card.partOfSpeech || '')}</div>
          </div>
          <div class="card-field card-field-meaning">
            <div class="card-field-label">📖 Meaning</div>
            <div class="card-field-value" contenteditable="true" data-field="meaning" data-index="${index}">${this.escapeHtml(card.meaning || '')}</div>
          </div>
          <div class="card-field card-field-ipa">
            <div class="card-field-label">🇬🇧 IPA (UK)</div>
            <div class="card-field-value" contenteditable="true" data-field="ipaUK" data-index="${index}">${this.escapeHtml(card.ipaUK || '')}</div>
          </div>
          <div class="card-field card-field-ipa">
            <div class="card-field-label">🇺🇸 IPA (US)</div>
            <div class="card-field-value" contenteditable="true" data-field="ipaUS" data-index="${index}">${this.escapeHtml(card.ipaUS || '')}</div>
          </div>
          <div class="card-field">
            <div class="card-field-label">🆻🇳 Từ (Tiếng Việt)</div>
            <div class="card-field-value" contenteditable="true" data-field="wordVi" data-index="${index}">${this.escapeHtml(card.wordVi || '')}</div>
          </div>
          <div class="card-field">
            <div class="card-field-label">🆻🇳 Nghĩa (Tiếng Việt)</div>
            <div class="card-field-value" contenteditable="true" data-field="meaningVi" data-index="${index}">${this.escapeHtml(card.meaningVi || '')}</div>
          </div>
          <div class="card-field">
            <div class="card-field-label">💡 Example</div>
            <div class="card-field-value" contenteditable="true" data-field="example" data-index="${index}">${this.escapeHtml(card.example || '')}</div>
          </div>
          <div class="card-field">
            <div class="card-field-label">🆻🇳 Dịch Ví Dụ (Tiếng Việt)</div>
            <div class="card-field-value" contenteditable="true" data-field="exampleVi" data-index="${index}">${this.escapeHtml(card.exampleVi || '')}</div>
          </div>
          ${audioHtml}
          `;
    } else if (isCollocation) {
      // Audio buttons
      let audioHtml = '';
      if (card.collocationAudio || card.sentenceAudio) {
        audioHtml = '<div class="audio-controls">';
        if (card.collocationAudio) {
          audioHtml += `
            <button class="audio-btn" data-audio="${card.collocationAudio}" title="Play collocation audio">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              🔊 Collocation
            </button>`;
        }
        if (card.sentenceAudio) {
          audioHtml += `
            <button class="audio-btn" data-audio="${card.sentenceAudio}" title="Play sentence audio">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              🔊 Sentence
            </button>`;
        }
        audioHtml += '</div>';
      }

      cardBodyHtml = `
          <div class="card-field card-field-text">
            <div class="card-field-label">Cloze Text</div>
            <div class="card-field-value" contenteditable="true" data-field="text" data-index="${index}">${this.escapeHtml(card.text)}</div>
          </div>
          <div class="card-field card-field-hint">
            <div class="card-field-label">💡 Hint (shown on demand in Anki)</div>
            <div class="card-field-value hint-value" contenteditable="true" data-field="hint" data-index="${index}">${this.escapeHtml(card.hint || '')}</div>
          </div>
          ${audioHtml}
          <div class="card-field card-field-ipa">
            <div class="card-field-label">🗣️ Pronunciation (IPA)</div>
            <div class="card-field-value" contenteditable="true" data-field="ipa" data-index="${index}">${this.escapeHtml(card.ipa || '')}</div>
          </div>
          <div class="card-field card-field-meaning">
            <div class="card-field-label">📖 Meaning</div>
            <div class="card-field-value" contenteditable="true" data-field="meaning" data-index="${index}">${this.escapeHtml(card.meaning || '')}</div>
          </div>
          <div class="card-field card-field-type">
            <div class="card-field-label">🏷️ Collocation Type</div>
            <div class="card-field-value" contenteditable="true" data-field="collocationType" data-index="${index}">${this.escapeHtml(card.collocationType || '')}</div>
          </div>
          <div class="card-field card-field-alternatives">
            <div class="card-field-label">🔄 Alternatives</div>
            <div class="card-field-value" contenteditable="true" data-field="alternatives" data-index="${index}">${this.escapeHtml(card.alternatives || '')}</div>
          </div>
          <div class="card-field card-field-example">
            <div class="card-field-label">💡 Example</div>
            <div class="card-field-value" contenteditable="true" data-field="example" data-index="${index}">${this.escapeHtml(card.example || '')}</div>
          </div>
          <div class="card-field card-field-insights">
            <div class="card-field-label">🔍 Insights</div>
            <div class="card-field-value" contenteditable="true" data-field="insights" data-index="${index}">${this.escapeHtml(card.insights || '')}</div>
          </div>
            `;
    } else if (isCloze) {
      let suggestionsHtml = '';
      if (card.suggestions) {
        suggestionsHtml = `
          <div class="card-field card-field-text">
            <div class="card-field-label">Suggestions / Word Bank</div>
            <div class="card-field-value" contenteditable="true" data-field="suggestions" data-index="${index}">${this.escapeHtml(card.suggestions)}</div>
          </div>`;
      }

      cardBodyHtml = `
          ${suggestionsHtml}
          <div class="card-field card-field-text">
            <div class="card-field-label">Cloze Text</div>
            <div class="card-field-value" contenteditable="true" data-field="text" data-index="${index}">${this.escapeHtml(card.text)}</div>
          </div>
          <div class="card-field card-field-back-extra">
            <div class="card-field-label">Explanation</div>
            <div class="card-field-value" contenteditable="true" data-field="backExtra" data-index="${index}">${this.escapeHtml(card.backExtra || '')}</div>
          </div>
            `;
    } else {
      cardBodyHtml = `
          <div class="card-field card-field-front">
            <div class="card-field-label">Front</div>
            <div class="card-field-value" contenteditable="true" data-field="front" data-index="${index}">${this.escapeHtml(card.front)}</div>
          </div>
          <div class="card-field card-field-back">
            <div class="card-field-label">Back</div>
            <div class="card-field-value" contenteditable="true" data-field="back" data-index="${index}">${this.escapeHtml(card.back)}</div>
          </div>
          <div class="card-field card-field-context">
            <div class="card-field-label">Context</div>
            <div class="card-field-value" contenteditable="true" data-field="context" data-index="${index}">${this.escapeHtml(card.context)}</div>
          </div>
          <div class="card-field card-field-example">
            <div class="card-field-label">Example</div>
            <div class="card-field-value" contenteditable="true" data-field="example" data-index="${index}">${this.escapeHtml(card.example)}</div>
          </div>
            `;
    }

    return `
      <div class="card" data-index="${index}">
        <div class="card-header">
          <div class="card-tags">${tagsHtml}</div>
          <div class="card-actions">
            <button class="card-action-btn delete" data-index="${index}" title="Remove card">🗑</button>
          </div>
        </div>
        <div class="card-body">
            ${cardBodyHtml}
        </div>
      </div>
    `;
  },

  renderCards(cards) {
    const container = document.getElementById('cards-container');
    const section = document.getElementById('cards-section');
    const countEl = document.getElementById('card-count');
    const pushBtn = document.getElementById('push-btn');

    if (!cards || cards.length === 0) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    countEl.textContent = `(${cards.length})`;
    container.innerHTML = cards.map((card, i) => this.renderCard(card, i)).join('');
    pushBtn.disabled = false;

    // Attach edit listeners
    container.querySelectorAll('[contenteditable]').forEach(el => {
      el.addEventListener('blur', (e) => {
        const index = parseInt(e.target.dataset.index);
        const field = e.target.dataset.field;
        if (window.appState && window.appState.cards[index]) {
          window.appState.cards[index][field] = e.target.textContent;
        }
      });
    });

    // Attach delete listeners
    container.querySelectorAll('.card-action-btn.delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.currentTarget.dataset.index);
        if (window.appState) {
          window.appState.cards.splice(index, 1);
          this.renderCards(window.appState.cards);
        }
      });
    });

    // Attach audio play listeners
    container.querySelectorAll('.audio-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const audioData = e.currentTarget.dataset.audio;
        if (audioData) {
          this.playAudio(audioData, e.currentTarget);
        }
      });
    });
  },

  playAudio(base64WavData, buttonEl) {
    try {
      const audio = new Audio(`data:audio/wav;base64,${base64WavData}`);

      // Visual feedback
      if (buttonEl) {
        buttonEl.classList.add('playing');
        audio.addEventListener('ended', () => {
          buttonEl.classList.remove('playing');
        });
        audio.addEventListener('error', () => {
          buttonEl.classList.remove('playing');
        });
      }

      audio.play().catch(err => {
        console.error('Audio playback error:', err);
        this.showToast('Failed to play audio.', 'error');
        if (buttonEl) buttonEl.classList.remove('playing');
      });
    } catch (err) {
      console.error('Audio creation error:', err);
      this.showToast('Failed to play audio.', 'error');
    }
  },

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },
};
