# Anki TOEIC Reading Helper

Anki TOEIC Reading Helper is a local study app that turns TOEIC questions, grammar examples, collocations, and vocabulary into ready-to-review Anki cards. You can paste text or upload images, generate cards with Gemini, review and edit them in the browser, and push them straight to Anki with the right deck, note type, tags, and audio support for vocabulary and collocation study.

## Prerequisites

- **Node.js** 18+
- **Anki** desktop app with [AnkiConnect](https://ankiweb.net/shared/info/2055492159) addon installed
- **Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

## Setup

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open http://localhost:3000 in your browser.

## Usage

1. **Set your API key** — Click the ⚙️ gear icon and enter your Gemini API key
2. **Select TOEIC part** — Choose Part 5, 6, or 7
3. **Input your question** — Paste text or upload a screenshot
4. **Generate** — Click "Generate Cards" to analyze the question
5. **Review & edit** — Preview cards, edit content inline, remove unwanted ones
6. **Push to Anki** — Make sure Anki is open, then click "Push to Anki"

## Card Types

Cards are auto-tagged for easy review:

| Tag | Description |
|-----|-------------|
| `toeic::vocab` | Vocabulary definitions and usage |
| `toeic::grammar` | Grammar rules and explanations |
| `toeic::pattern` | Sentence patterns and structures |
| `toeic::comprehension` | Reading comprehension Q&A |
| `toeic::part5/6/7` | TOEIC part identifier |

## Tech Stack

- **Backend**: Node.js + Express + TypeScript
- **AI**: Google Gemini API (`@google/genai`)
- **Anki**: AnkiConnect (localhost:8765)
- **Frontend**: Vanilla HTML/CSS/JS
