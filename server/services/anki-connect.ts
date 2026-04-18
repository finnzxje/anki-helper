const ANKI_CONNECT_URL = "http://127.0.0.1:8765";
const ANKI_CONNECT_VERSION = 6;

interface AnkiConnectRequest {
  action: string;
  version: number;
  params?: Record<string, any>;
}

interface AnkiConnectResponse {
  result: any;
  error: string | null;
}

async function invoke(
  action: string,
  params?: Record<string, any>,
): Promise<any> {
  const request: AnkiConnectRequest = {
    action,
    version: ANKI_CONNECT_VERSION,
    ...(params && { params }),
  };

  const response = await fetch(ANKI_CONNECT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  const data: AnkiConnectResponse = await response.json();

  if (data.error) {
    throw new Error(`AnkiConnect error: ${data.error}`);
  }

  return data.result;
}

export async function checkConnection(): Promise<boolean> {
  try {
    await invoke("version");
    return true;
  } catch {
    return false;
  }
}

export async function getDecks(): Promise<string[]> {
  return invoke("deckNames");
}

export async function ensureDeckExists(deckName: string): Promise<void> {
  await invoke("createDeck", { deck: deckName });
}

export async function getModelNames(): Promise<string[]> {
  return invoke("modelNames");
}

export async function updateModelStyling(
  modelName: string,
  css: string,
): Promise<void> {
  await invoke("updateModelStyling", {
    model: {
      name: modelName,
      css,
    },
  });
}

const TOEIC_MODEL_CSS = `.toeic-card {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}
.front-content {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 12px;
}
.back-content {
  font-size: 17px;
  color: #16213e;
  margin-bottom: 12px;
}
.context {
  background: #f0f4f8;
  border-left: 4px solid #4a90d9;
  padding: 10px 14px;
  margin: 10px 0;
  border-radius: 4px;
  font-size: 14px;
  color: #555;
}
.example {
  background: #f0faf0;
  border-left: 4px solid #48bb78;
  padding: 10px 14px;
  margin: 10px 0;
  border-radius: 4px;
  font-size: 14px;
  color: #555;
  font-style: italic;
}
hr#answer {
  border: none;
  border-top: 2px solid #e2e8f0;
  margin: 16px 0;
}`;

export async function ensureModelExists(modelName: string): Promise<void> {
  const models: string[] = await getModelNames();
  if (models.includes(modelName)) {
    await updateModelStyling(modelName, TOEIC_MODEL_CSS);
    return;
  }

  await invoke("createModel", {
    modelName,
    inOrderFields: ["Front", "Back", "Context", "Example"],
    cardTemplates: [
      {
        Name: "TOEIC Card",
        Front: `<div class="toeic-card">
  <div class="front-content">{{Front}}</div>
  {{#Context}}<div class="context"><strong>Context:</strong><br>{{Context}}</div>{{/Context}}
</div>`,
        Back: `<div class="toeic-card">
  <div class="front-content">{{Front}}</div>
  <hr id="answer">
  <div class="back-content">{{Back}}</div>
  {{#Context}}<div class="context"><strong>Context:</strong><br>{{Context}}</div>{{/Context}}
  {{#Example}}<div class="example"><strong>Example:</strong><br>{{Example}}</div>{{/Example}}
</div>`,
      },
    ],
    css: TOEIC_MODEL_CSS,
  });
}

const CLOZE_MODEL_CSS = `.toeic-card {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}
.front-content {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 12px;
}
.cloze {
    font-weight: bold;
    color: #3182ce;
}
.context {
  background: #f0f4f8;
  border-left: 4px solid #4a90d9;
  padding: 10px 14px;
  margin: 10px 0;
  border-radius: 4px;
  font-size: 14px;
  color: #555;
}
hr#answer {
  border: none;
  border-top: 2px solid #e2e8f0;
  margin: 16px 0;
}`;

export async function ensureClozeModelExists(modelName: string): Promise<void> {
  const models: string[] = await getModelNames();
  if (models.includes(modelName)) {
    await updateModelStyling(modelName, CLOZE_MODEL_CSS);
    return;
  }

  await invoke("createModel", {
    modelName,
    isCloze: true,
    inOrderFields: ["Text", "Back Extra"],
    cardTemplates: [
      {
        Name: "Cloze Card",
        Front: `<div class="toeic-card">
  <div class="front-content">{{cloze:Text}}</div>
</div>`,
        Back: `<div class="toeic-card">
  <div class="front-content">{{cloze:Text}}</div>
  <hr id="answer">
  {{#Back Extra}}<div class="context"><strong>Explanation:</strong><br>{{Back Extra}}</div>{{/Back Extra}}
</div>`,
      },
    ],
    css: CLOZE_MODEL_CSS,
  });
}

const CLOZE_TYPING_V2_CSS = `.toeic-card {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}
.front-content {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 12px;
}
.cloze {
    font-weight: bold;
    color: #3182ce;
}
.context {
  background: #f0f4f8;
  border-left: 4px solid #4a90d9;
  padding: 10px 14px;
  margin: 10px 0;
  border-radius: 4px;
  font-size: 14px;
  color: #555;
}
hr#answer {
  border: none;
  border-top: 2px solid #e2e8f0;
  margin: 16px 0;
}
input#typeans {
    width: 100%;
    padding: 12px;
    font-size: 16px;
    border: 2px solid #e2e8f0;
    border-radius: 6px;
    margin-top: 10px;
    font-family: inherit;
    text-align: center;
}
input#typeans:focus {
    outline: none;
    border-color: #3182ce;
}`;

export async function ensureClozeTypingModelV2Exists(
  modelName: string,
): Promise<void> {
  const models: string[] = await getModelNames();
  if (models.includes(modelName)) {
    await updateModelStyling(modelName, CLOZE_TYPING_V2_CSS);
    return;
  }

  await invoke("createModel", {
    modelName,
    isCloze: true,
    inOrderFields: ["Text", "Back Extra", "Suggestions"],
    cardTemplates: [
      {
        Name: "Cloze Typing Card v2",
        Front: `<div class="toeic-card">
  {{#Suggestions}}<div class="context"><strong>Word Bank / Instructions:</strong><br>{{Suggestions}}</div>{{/Suggestions}}
  <div class="front-content">{{cloze:Text}}</div>
  <br>
  {{type:cloze:Text}}
</div>`,
        Back: `<div class="toeic-card">
  {{#Suggestions}}<div class="context"><strong>Word Bank / Instructions:</strong><br>{{Suggestions}}</div>{{/Suggestions}}
  <div class="front-content">{{cloze:Text}}</div>
  <br>
  {{type:cloze:Text}}
  <hr id="answer">
  {{#Back Extra}}<div class="context"><strong>Explanation:</strong><br>{{Back Extra}}</div>{{/Back Extra}}
</div>`,
      },
    ],
    css: CLOZE_TYPING_V2_CSS,
  });
}

const COLLOCATION_MODEL_CSS = `.collocation-card {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}
.front-content {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 12px;
}
.cloze {
  font-weight: bold;
  color: #3182ce;
}
.audio-section {
  margin: 12px 0;
}
.audio-item {
  margin: 6px 0;
  font-size: 15px;
}
.info-box {
  padding: 10px 14px;
  margin: 10px 0;
  border-radius: 4px;
  font-size: 14px;
  color: #555;
}
.ipa-box {
  background: #f8fafc;
  border-left: 4px solid #94a3b8;
  font-family: 'Arial', sans-serif; /* Fallback for IPA characters */
}
.meaning-box {
  background: #f0f4f8;
  border-left: 4px solid #4a90d9;
}
.type-box {
  background: #f5f0ff;
  border-left: 4px solid #8b5cf6;
}
.alternatives-box {
  background: #fff8f0;
  border-left: 4px solid #f59e0b;
}
.example-box {
  background: #f0faf0;
  border-left: 4px solid #48bb78;
  font-style: italic;
}
.insights-box {
  background: #f0fff8;
  border-left: 4px solid #10b981;
}
hr#answer {
  border: none;
  border-top: 2px solid #e2e8f0;
  margin: 16px 0;
}
input#typeans {
  width: 100%;
  padding: 12px;
  font-size: 16px;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  margin-top: 10px;
  font-family: inherit;
  text-align: center;
}
input#typeans:focus {
  outline: none;
  border-color: #3182ce;
}
.hint-section {
  margin: 12px 0;
  text-align: center;
}
.hint-btn {
  padding: 8px 20px;
  border: 2px solid #f59e0b;
  border-radius: 8px;
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}
.hint-btn:hover {
  background: rgba(245, 158, 11, 0.2);
}
.hint-text {
  margin-top: 8px;
  font-size: 22px;
  font-weight: 700;
  color: #f59e0b;
  letter-spacing: 2px;
  font-family: 'Courier New', monospace;
}`;

export async function ensureCollocationModelExists(
  modelName: string,
): Promise<void> {
  const models: string[] = await getModelNames();
  if (models.includes(modelName)) {
    await updateModelStyling(modelName, COLLOCATION_MODEL_CSS);
    return;
  }

  await invoke("createModel", {
    modelName,
    isCloze: true,
    inOrderFields: [
      "Text",
      "Hint",
      "Meaning",
      "IPA",
      "Collocation Type",
      "Alternatives",
      "Example",
      "Insights",
      "CollocationAudio",
      "SentenceAudio",
    ],
    cardTemplates: [
      {
        Name: "Collocation Cloze Typing Card v4",
        Front: `<div class="collocation-card">
  <div class="front-content">{{cloze:Text}}</div>
  {{#Hint}}<div class="hint-section">
    <button class="hint-btn" onclick="document.getElementById('hint-text').style.display='block';this.style.display='none';">
      💡 Show Hint
    </button>
    <div id="hint-text" class="hint-text" style="display:none;">{{Hint}}</div>
  </div>{{/Hint}}
  <br>
  {{type:cloze:Text}}
</div>`,
        Back: `<div class="collocation-card">
  <div class="front-content">{{cloze:Text}}</div>
  <br>
  {{type:cloze:Text}}
  <hr id="answer">
  <div class="audio-section">
    {{#CollocationAudio}}<div class="audio-item">🔊 Collocation: {{CollocationAudio}}</div>{{/CollocationAudio}}
    {{#SentenceAudio}}<div class="audio-item">🔊 Sentence: {{SentenceAudio}}</div>{{/SentenceAudio}}
  </div>
  {{#IPA}}<div class="info-box ipa-box"><strong>🗣️ Pronunciation:</strong> {{IPA}}</div>{{/IPA}}
  {{#Meaning}}<div class="info-box meaning-box"><strong>📖 Meaning:</strong><br>{{Meaning}}</div>{{/Meaning}}
  {{#Collocation Type}}<div class="info-box type-box"><strong>🏷️ Type:</strong> {{Collocation Type}}</div>{{/Collocation Type}}
  {{#Alternatives}}<div class="info-box alternatives-box"><strong>🔄 Alternatives:</strong><br>{{Alternatives}}</div>{{/Alternatives}}
  {{#Example}}<div class="info-box example-box"><strong>💡 Example:</strong><br>{{Example}}</div>{{/Example}}
  {{#Insights}}<div class="info-box insights-box"><strong>🔍 Insights:</strong><br>{{Insights}}</div>{{/Insights}}
</div>`,
      },
    ],
    css: COLLOCATION_MODEL_CSS,
  });
}

const VOCABULARY_MODEL_CSS = `.vocab-card {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  font-size: 16px;
  line-height: 1.6;
  max-width: 620px;
  margin: 0 auto;
  padding: 20px;
}
.vocab-sentence {
  font-size: 20px;
  font-weight: 500;
  color: #1a1a2e;
  margin-bottom: 14px;
  line-height: 1.7;
}
.vocab-sentence u strong {
  color: #2563eb;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 3px;
}
.vocab-word {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 6px;
}
.vocab-pos {
  display: inline-block;
  font-size: 13px;
  font-style: italic;
  color: #6b7280;
  margin-bottom: 14px;
}
.info-box {
  padding: 10px 14px;
  margin: 10px 0;
  border-radius: 4px;
  font-size: 14px;
  color: #374151;
}
.meaning-box {
  background: #eff6ff;
  border-left: 4px solid #2563eb;
  font-size: 16px;
}
.meaning-vi-box {
  background: #fdf2f8;
  border-left: 4px solid #d946ef;
  font-size: 15px;
}
.word-vi-box {
  background: #fefce8;
  border-left: 4px solid #eab308;
  font-size: 15px;
  font-weight: 600;
}
.ipa-box {
  background: #f8fafc;
  border-left: 4px solid #94a3b8;
  font-family: 'Arial', sans-serif;
}
.example-box {
  background: #f0fdf4;
  border-left: 4px solid #22c55e;
}
.example-vi {
  display: block;
  margin-top: 6px;
  color: #16a34a;
  font-style: italic;
  font-size: 13px;
}
.audio-section {
  margin: 12px 0;
}
.audio-item {
  margin: 6px 0;
  font-size: 15px;
}
hr#answer {
  border: none;
  border-top: 2px solid #e2e8f0;
  margin: 16px 0;
}`;

export async function ensureVocabularyModelExists(
  modelName: string,
): Promise<void> {
  const models: string[] = await getModelNames();
  if (models.includes(modelName)) {
    await updateModelStyling(modelName, VOCABULARY_MODEL_CSS);
    return;
  }

  await invoke("createModel", {
    modelName,
    inOrderFields: [
      "Word",
      "WordVi",
      "Sentence",
      "Meaning",
      "MeaningVi",
      "PartOfSpeech",
      "IpaUK",
      "IpaUS",
      "Example",
      "ExampleVi",
      "WordAudio",
      "SentenceAudio",
    ],
    cardTemplates: [
      {
        Name: "Sentence → Meaning",
        Front: `<div class="vocab-card">
  {{WordAudio}}
  <div class="vocab-sentence">{{Sentence}}</div>
</div>`,
        Back: `<div class="vocab-card">
  {{SentenceAudio}}
  <div class="vocab-sentence">{{Sentence}}</div>
  <hr id="answer">
  <div class="info-box meaning-box"><strong>📖 Meaning:</strong><br>{{Meaning}}</div>
  {{#MeaningVi}}<div class="info-box meaning-vi-box"><strong>🇻🇳 Nghĩa:</strong><br>{{MeaningVi}}</div>{{/MeaningVi}}
  <div class="info-box ipa-box"><strong>🗣️ IPA:</strong> 🇬🇧 {{IpaUK}} &nbsp; 🇺🇸 {{IpaUS}}</div>
  {{#PartOfSpeech}}<span class="vocab-pos">{{PartOfSpeech}}</span>{{/PartOfSpeech}}
  {{#Example}}<div class="info-box example-box"><strong>💡 Example:</strong><br>{{Example}}<br><span class="example-vi">{{ExampleVi}}</span></div>{{/Example}}
</div>`,
      },
      {
        Name: "Meaning → Word",
        Front: `<div class="vocab-card">
  <div class="info-box meaning-box"><strong>📖 Meaning:</strong><br>{{Meaning}}</div>
  {{#PartOfSpeech}}<span class="vocab-pos">{{PartOfSpeech}}</span>{{/PartOfSpeech}}
</div>`,
        Back: `<div class="vocab-card">
  <div class="info-box meaning-box"><strong>📖 Meaning:</strong><br>{{Meaning}}</div>
  {{#MeaningVi}}<div class="info-box meaning-vi-box"><strong>🇻🇳 Nghĩa:</strong><br>{{MeaningVi}}</div>{{/MeaningVi}}
  {{#PartOfSpeech}}<span class="vocab-pos">{{PartOfSpeech}}</span>{{/PartOfSpeech}}
  <hr id="answer">
  <div class="vocab-word">{{Word}}</div>
  {{#WordVi}}<div class="info-box word-vi-box"><strong>🇻🇳</strong> {{WordVi}}</div>{{/WordVi}}
  <div class="info-box ipa-box"><strong>🗣️ IPA:</strong> 🇬🇧 {{IpaUK}} &nbsp; 🇺🇸 {{IpaUS}}</div>
  {{#Example}}<div class="info-box example-box"><strong>💡 Example:</strong><br>{{Example}}<br><span class="example-vi">{{ExampleVi}}</span></div>{{/Example}}
  <div class="audio-section">
    {{#WordAudio}}<div class="audio-item">🔊 {{WordAudio}}</div>{{/WordAudio}}
  </div>
</div>`,
      },
    ],
    css: VOCABULARY_MODEL_CSS,
  });
}


export async function storeMediaFile(
  filename: string,
  base64Data: string,
): Promise<string> {
  return invoke("storeMediaFile", {
    filename,
    data: base64Data,
  });
}

export interface CardToAdd {
  front?: string;
  back?: string;
  context?: string;
  example?: string;
  tags: string[];

  // Cloze specific
  text?: string;
  backExtra?: string;
  suggestions?: string;

  // Collocation specific
  meaning?: string;
  ipa?: string;
  collocationType?: string;
  alternatives?: string;
  insights?: string;
  hint?: string;
  collocationAudio?: string;
  sentenceAudio?: string;
  collocationAudioFilename?: string;
  sentenceAudioFilename?: string;

  // Vocabulary specific
  word?: string;
  wordVi?: string;
  sentence?: string;
  partOfSpeech?: string;
  ipaUK?: string;
  ipaUS?: string;
  meaningVi?: string;
  exampleVi?: string;
  wordAudio?: string;
  wordAudioFilename?: string;

  // Image specific
  questionImages?: { base64: string; ext: string; filename?: string }[];
}

export async function addNotes(
  deckName: string,
  modelName: string,
  cards: CardToAdd[],
): Promise<(number | null)[]> {
  const notes = cards.map((card) => {
    const isCloze = modelName.toLowerCase().includes("cloze");
    const isCollocation = modelName.toLowerCase().includes("collocation");
    const isVocabulary = modelName.toLowerCase().includes("vocabulary");
    let fields: Record<string, string> = {};

    if (isVocabulary) {
      fields = {
        Word: card.word || "",
        WordVi: card.wordVi || "",
        Sentence: card.sentence || "",
        Meaning: card.meaning || "",
        MeaningVi: card.meaningVi || "",
        PartOfSpeech: card.partOfSpeech || "",
        IpaUK: card.ipaUK || "",
        IpaUS: card.ipaUS || "",
        Example: card.example || "",
        ExampleVi: card.exampleVi || "",
        WordAudio: card.wordAudioFilename
          ? `[sound:${card.wordAudioFilename}]`
          : "",
        SentenceAudio: card.sentenceAudioFilename
          ? `[sound:${card.sentenceAudioFilename}]`
          : "",
      };
    } else if (isCollocation) {
      fields = {
        Text: card.text || "",
        Hint: card.hint || "",
        Meaning: card.meaning || "",
        IPA: card.ipa || "",
        "Collocation Type": card.collocationType || "",
        Alternatives: card.alternatives || "",
        Example: card.example || "",
        Insights: card.insights || "",
        CollocationAudio: card.collocationAudioFilename
          ? `[sound:${card.collocationAudioFilename}]`
          : "",
        SentenceAudio: card.sentenceAudioFilename
          ? `[sound:${card.sentenceAudioFilename}]`
          : "",
      };
    } else if (isCloze) {
      fields = {
        Text: card.text || "",
        "Back Extra": card.backExtra || "",
        Suggestions: card.suggestions || "",
      };
    } else {
      fields = {
        Front: card.front || "",
        Back: card.back || "",
        Context: card.context || "",
        Example: card.example || "",
      };
    }

    return {
      deckName,
      modelName,
      fields,
      options: {
        allowDuplicate: false,
        duplicateScope: "deck",
      },
      tags: card.tags,
    };
  });

  console.log("Sending notes to Anki:", JSON.stringify(notes, null, 2));
  return invoke("addNotes", { notes });
}
