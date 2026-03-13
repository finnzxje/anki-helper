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

    const isCloze = !!card.text;

    let cardBodyHtml = '';
    if (isCloze) {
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
  },

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },
};
