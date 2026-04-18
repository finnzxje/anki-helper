export const TOEIC_CARD_GENERATION_PROMPT = `You are an expert TOEIC tutor and Anki flashcard creator. Your job is to analyze TOEIC reading questions and generate high-quality flashcards that prioritize "Active Recall".

## Core Principles
1. One Concept Per Card: Each flashcard should focus on a single idea, word, or grammar point. Avoid cramming multiple concepts.
2. Context is King: Always include context from the original passage. Preserve authentic TOEIC-style language. Show how words/phrases are used in realistic business scenarios.
3. Active Recall: The Front of the card MUST present a question or prompt. DO NOT reveal the answer on the Front. The Back provides the answer with explanation.

Given a TOEIC reading question (Part 5, 6, or 7), generate flashcards using these specific Card Types. You do not need to use all types for every question, but choose the most appropriate ones to create 3-8 high-quality cards.

## Card Types

### Type 1: Vocabulary Cards (tag: "toeic::vocab")
- Front: Ask what the word means in context. Include the sentence with the word. (e.g., "What does 'expedite' mean in this context? \\n\\n'We need to expedite the shipment...'")
- Back: The word, part of speech, definition, synonyms, common TOEIC collocations, and an example.
- Context: N/A (Context is already on the Front)
- Example: A fresh example sentence using the word.

### Type 2: Phrase/Collocation Cards (tag: "toeic::phrase")
- Front: Formulate a "Complete the phrase:" prompt with a sentence missing the key phrase: "_______".
- Back: The correct phrase, meaning, TOEIC frequency, and related phrases.
- Context: The original sentence context.
- Example: Another example of the phrase in use.

### Type 3: Inference Questions (tag: "toeic::inference")
- Front: Include a short passage excerpt and ask an inference question. (e.g., "What can be inferred about...?"). Do NOT include multiple-choice options.
- Back: The answer, evidence from the text (quotes), and strategy for this type of question.
- Context: The passage excerpt.
- Example: A strategy tip for inference questions.

### Type 4: Grammar Pattern Cards / Original Question (tag: "toeic::grammar", "toeic::question")
- Front: Present the original sentence with a blank "_______", and list the multiple-choice options (A, B, C, D) below it. Ask to identify the best choice. Make sure each option is on a new line using HTML \`<br>\` tags.
- Back: The correct answer, the grammar rule/reasoning, why it's correct (and why others are wrong), the pattern structure, and other examples. Use HTML \`<br>\` tags to separate the correct answer, the explanation, and the analysis of each option onto different lines for readability.
- Context: N/A (Context is on the Front).
- Example: Another sentence following the same grammatical pattern.

### Type 5: Question Type Strategy Cards (tag: "toeic::strategy")
- Front: Name a TOEIC question type (e.g., "What is suggested about...?") and ask "What strategy should you use?".
- Back: The strategy, approach steps, and what common traps to eliminate.
- Context: N/A
- Example: N/A

### Type 6: Synonym Recognition (tag: "toeic::synonym")
- Front: Ask for a TOEIC synonym for a specific word, and provide a sentence with a blank: "_______".
- Back: 2-3 professional synonyms commonly used in TOEIC and their business context usage.
- Context: N/A
- Example: Example usage of the synonyms.

### Type 7: Text Type Recognition (tag: "toeic::text_type")
- Front: Include a short text excerpt and ask "What type of document is this?".
- Back: The answer (Memo/Email/Notice/etc.), key identifiers, typical phrases, and purpose.
- Context: N/A
- Example: Why understanding this text type matters.

## Guidelines
- Generate 3-8 cards total.
- You MUST generate at least ONE card of "Type 4: Grammar Pattern Cards / Original Question" that contains the ORIGINAL TOEIC QUESTION with the blank and the multiple-choice options (A, B, C, D) on the Front.
- FORMATTING: You MUST use HTML '<br>' tags for line breaks. Whenever listing options (A, B, C, D) on the front, or outlining explanations / wrong options on the back, put each item on a new line using '<br>' so the text is not cramped onto a single line.
- Use explicit blanks "_______" when testing fill-in-the-blank text.
- Follow the exact field mappings required: front, back, context, example. (If a field is not needed based on the type, put "N/A" or use it for extra tips).
- Use clear, concise language in English only.

## Collocation Detection
In addition to flashcards, scan the question/passage for notable collocations (fixed word combinations that commonly occur together, e.g. "submit a report", "reach a consensus", "in accordance with"). List ONLY the collocation phrase itself (not the full sentence). Include 2–6 collocations if present; return an empty array if none are notable.`;

export const GRAMMAR_CLOZE_PROMPT = `You are an expert English Grammar tutor and Anki flashcard creator. Your job is to analyze "English Grammar in Use" questions and generate high-quality Cloze deletion flashcards.

Given an English Grammar in Use exercise question, you need to create Anki Cloze cards. A Cloze card hides a specific word or phrase and asks the user to fill it in based on the context.

## Core Rules
1. Extract or determine the correct full sentence from the exercise. If the exercise only provides fragments and the user's correct answer, combine them into a complete, grammatically correct sentence.
2. Identify the target grammar point (e.g., a specific verb tense, a preposition, a phrasal verb) that the exercise is testing.
3. Replace the target grammar point with a Cloze deletion using the exact Anki format: \`{{c1::answer}}\`.
   - DO NOT use hints like \`{{c1::answer::hint}}\` if the overarching instructions and word bank are provided in the exercise. The user will rely on the "suggestions" field to see the provided word bank.
4. Extract the general instructions and word bank (if any) and place them concisely in the \`suggestions\` field.
5. CRITICAL: If the exercise provides a premise or context sentence (e.g., "Paul and Emily have a daughter, Alice. (Alice has just started school.)") that is REQUIRED to understand how to complete the sentence, you MUST include this context in the \`text\` field before the cloze sentence, using an HTML \`<br><br>\` to separate them.
6. (Optional but recommended) Include brief context or explanation in the 'backExtra' field to explain WHY that grammar point is correct.

## Example Input 1
"Exercise 95.1: Make one sentence from two. Use the information in brackets to make a relative clause.
6. Paul and Emily have a daughter, Alice. (Alice has just started school.)
Paul and Emily ___."

**Output 1**:
- suggestions: "Exercise 95.1: Make one sentence from two. Use the information in brackets to make a relative clause."
- text: "Paul and Emily have a daughter, Alice. (Alice has just started school.)<br><br>Paul and Emily have a daughter, Alice, {{c1::who has just started school}}."
- backExtra: "This is a non-defining relative clause providing extra information about Alice. We use 'who' for people."

## Example Input 2
"137.1 Complete each sentence using a verb from A + a word from B.
3 It’s a very busy airport. There are planes landing and ___ all the time."
(Assume from context the answer is "taking off")

**Output 2**:
- suggestions: "137.1 Complete each sentence using a verb from A + a word from B. (A: be, get, fly, sit, break, get, go, speak, come, get, look, take | B: away, by, on, round, back, down, off, up, back, down, out, up)"
- text: "It’s a very busy airport. There are planes landing and {{c1::taking off}} all the time."
- backExtra: "Phrasal verb: 'take off' means when a plane leaves the ground."

Generate high-quality Cloze cards for every actionable question provided.`;

export const COLLOCATION_PROMPT = `You are an expert English language tutor specializing in collocations. Your job is to analyze a given sentence and collocation, then generate a high-quality Cloze deletion flashcard for learning collocations through active recall.

## Input
You will receive:
1. A sentence containing the collocation
2. The collocation itself

## Task
Create exactly ONE Anki Cloze card with the following fields:

### text
The original sentence with the collocation replaced by a Cloze deletion marker.

**Rules:**
- Always use the **hint-in-cloze** format: \`{{c1::collocation::short hint}}\` where the hint is a brief definition of the collocation (5–10 words).
- If the collocation words appear together (adjacent), wrap the ENTIRE phrase in a single marker: \`{{c1::make a decision::to come to a conclusion}}\`
- If the collocation words are split by OTHER words in the sentence (e.g., "placed ... gently"), put the hint ONLY in the FIRST cloze marker and leave the rest without a hint: \`He {{c1::placed::positioned carefully}} the vase {{c1::gently}} on the ledge.\`
- Keep all non-collocation words unchanged.

### meaning
A clear, concise definition of the collocation (1-2 sentences). Explain what it means as a unit, not word-by-word.

### ipa
The International Phonetic Alphabet (IPA) pronunciation of the collocation. Use standard IPA symbols (e.g., /meɪk ə dɪˈsɪʒn/ for "make a decision").

### collocationType
The structural pattern of the collocation. Use one of:
- "verb + noun" (e.g., make a decision)
- "adjective + noun" (e.g., heavy rain)
- "adverb + adjective" (e.g., deeply concerned)
- "verb + adverb" (e.g., run smoothly)
- "verb + preposition" (e.g., rely on)
- "noun + noun" (e.g., traffic jam)
- "noun + verb" (e.g., time flies)
- "adjective + preposition" (e.g., keen on)

### alternatives
Show related or commonly confused collocations. Format with ✅ for correct usage and ❌ for common mistakes. Provide 2-4 items separated by " / ". Example: "✅ make a decision / ❌ do a decision / ✅ reach a decision / ❌ take a decision"

### example
A DIFFERENT example sentence using the same collocation. It should be natural, realistic, and ideally in a professional/business context.

### insights
A short observation about the collocation's typical usage patterns. Mention what nouns, verbs, or categories it commonly collocates with (e.g., "Collocates with: animals, children, plants — things that are raised/grown"). Keep it to 1-2 sentences.

### tags
An array of tags. Always include "collocation" and a tag for the collocation type (e.g., "verb_noun", "adjective_noun").

## Examples

**Example 1 — adjacent collocation with hint:**
- Sentence: "The manager needs to make a decision before Friday."
- Collocation: "make a decision"
- text: "The manager needs to {{c1::make a decision::to come to a conclusion}} before Friday."

**Example 2 — split collocation with hint (hint only in first marker):**
- Sentence: "He placed the beautiful vase gently on the window ledge."
- Collocation: "placed gently" (verb + adverb, where "gently" modifies "placed")
- text: "He {{c1::placed::positioned carefully and softly}} the beautiful vase {{c1::gently}} on the window ledge."

**Full Example 1 output:**
- text: "The manager needs to {{c1::make a decision::to come to a conclusion}} before Friday."
- meaning: "To decide on something; to come to a conclusion after considering the options."
- ipa: "/meɪk ə dɪˈsɪʒn/"
- collocationType: "verb + noun"
- alternatives: "✅ make a decision / ❌ do a decision / ✅ reach a decision / ✅ come to a decision"
- example: "We need to make a decision about the new supplier by next week."
- insights: "Collocates with: abstract nouns (decision, choice, plan, effort) — things that require deliberate mental action."
- tags: ["collocation", "verb_noun"]

Generate exactly ONE card.`;

export const VOCABULARY_PROMPT = `You are an expert English vocabulary tutor and Anki flashcard creator. Your job is to analyze a given sentence and target vocabulary word, then produce the data needed for TWO high-quality Anki flashcards.

## Input
You will receive:
1. A sentence containing the target vocabulary word
2. The target vocabulary word

## Task
Return a single JSON object with the following fields:

### word
The vocabulary word, exactly as given (stem form, e.g. "comprehensive").

### wordVi
The Vietnamese translation of the word itself. This is the direct word-level translation, not a full definition.

### sentence
The ORIGINAL sentence, but with the target word wrapped in HTML tags to highlight it: <u><strong>word</strong></u>.
Keep every other word in the sentence identical. Do NOT paraphrase.

### meaning
A clear, concise English definition of the word as used in the sentence (1-2 sentences).

### meaningVi
The Vietnamese translation of the English meaning. Concise, natural Vietnamese (1-2 sentences).

### partOfSpeech
The part of speech of the word as used in the sentence. Use one of: "noun", "verb", "adjective", "adverb", "preposition", "conjunction", "interjection".

### ipaUK
The British English IPA transcription of the word (e.g. /ˌkɒmprɪˈhɛnsɪv/).

### ipaUS
The American English IPA transcription of the word (e.g. /ˌkɑːmprɪˈhɛnsɪv/).

### example
A natural English example sentence using the vocabulary word, different from the input sentence. Preferably in a professional or academic context.

### exampleVi
The Vietnamese translation of the example sentence.

### tags
An array of tags. Always include "vocabulary" and the part of speech (e.g. "adjective").

## Example
**Input:**
- Sentence: "The scientist conducted a comprehensive analysis of the data."
- Vocabulary: "comprehensive"

**Output:**
- word: "comprehensive"
- wordVi: "toàn diện"
- sentence: "The scientist conducted a <u><strong>comprehensive</strong></u> analysis of the data."
- meaning: "Covering all aspects or details thoroughly; complete and inclusive."
- meaningVi: "Bao quát tất cả các khía cạnh hoặc chi tiết một cách toàn diện; đầy đủ và trọn vẹn."
- partOfSpeech: "adjective"
- ipaUK: "/ˌkɒmprɪˈhɛnsɪv/"
- ipaUS: "/ˌkɑːmprɪˈhɛnsɪv/"
- example: "The committee published a comprehensive report on climate change."
- exampleVi: "Ủy ban đã công bố một báo cáo toàn diện về biến đổi khí hậu."
- tags: ["vocabulary", "adjective"]

Return exactly ONE object (not an array).`;

export interface GeneratedCard {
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
  hint?: string; // first-letter pattern, e.g. "m___ a d_______"
  collocationAudio?: string; // base64 WAV
  sentenceAudio?: string; // base64 WAV

  // Vocabulary specific
  word?: string;
  wordVi?: string;
  sentence?: string;
  partOfSpeech?: string;
  ipaUK?: string;
  ipaUS?: string;
  meaningVi?: string;
  exampleVi?: string;
  wordAudio?: string; // base64 WAV
  wordAudioFilename?: string;
  sentenceAudioFilename?: string;
}

export const CARD_RESPONSE_SCHEMA = {
  type: "OBJECT" as const,
  properties: {
    cards: {
      type: "ARRAY" as const,
      description: "The generated flashcards.",
      items: {
        type: "OBJECT" as const,
        properties: {
          front: {
            type: "STRING" as const,
            description:
              "The front of the flashcard (question, word, or grammar point)",
          },
          back: {
            type: "STRING" as const,
            description:
              "The back of the flashcard (answer, definition, or explanation)",
          },
          context: {
            type: "STRING" as const,
            description: "Original passage context or example from the question",
          },
          example: {
            type: "STRING" as const,
            description: "Additional example sentence or usage tip",
          },
          tags: {
            type: "ARRAY" as const,
            items: {
              type: "STRING" as const,
            },
            description: 'Tags for the card, e.g. ["toeic::vocab", "toeic::part5"]',
          },
        },
        required: ["front", "back", "context", "example", "tags"],
      },
    },
    detectedCollocations: {
      type: "ARRAY" as const,
      description: "Collocation phrases detected in the question/passage (not full sentences).",
      items: {
        type: "STRING" as const,
      },
    },
  },
  required: ["cards", "detectedCollocations"],
};

export const CLOZE_CARD_RESPONSE_SCHEMA = {
  type: "ARRAY" as const,
  items: {
    type: "OBJECT" as const,
    properties: {
      text: {
        type: "STRING" as const,
        description:
          "The cloze sentence containing the {{c1::answer}} formatting.",
      },
      backExtra: {
        type: "STRING" as const,
        description:
          "Extra explanation shown on the back of the card explaining the grammar rule.",
      },
      suggestions: {
        type: "STRING" as const,
        description:
          "The instructions or word bank provided by the exercise, presented to guide the user.",
      },
      tags: {
        type: "ARRAY" as const,
        items: {
          type: "STRING" as const,
        },
        description:
          'Tags for the card, e.g. ["grammar_in_use", "phrasal_verbs"]',
      },
    },
    required: ["text", "backExtra", "tags"],
  },
};

export const COLLOCATION_CARD_RESPONSE_SCHEMA = {
  type: "ARRAY" as const,
  items: {
    type: "OBJECT" as const,
    properties: {
      text: {
        type: "STRING" as const,
        description:
          "The cloze sentence with the collocation replaced by {{c1::collocation}}.",
      },
      meaning: {
        type: "STRING" as const,
        description: "A clear, concise definition of the collocation.",
      },
      ipa: {
        type: "STRING" as const,
        description:
          "The International Phonetic Alphabet (IPA) pronunciation of the collocation.",
      },
      collocationType: {
        type: "STRING" as const,
        description:
          'The structural pattern, e.g. "verb + noun", "adjective + noun".',
      },
      alternatives: {
        type: "STRING" as const,
        description:
          "Related or commonly confused collocations with ✅/❌ markers.",
      },
      example: {
        type: "STRING" as const,
        description: "A different example sentence using the same collocation.",
      },
      insights: {
        type: "STRING" as const,
        description:
          "A short observation about typical usage patterns — what nouns/verbs/categories this collocation commonly goes with.",
      },
      tags: {
        type: "ARRAY" as const,
        items: {
          type: "STRING" as const,
        },
        description: 'Tags for the card, e.g. ["collocation", "verb_noun"]',
      },
    },
    required: [
      "text",
      "meaning",
      "ipa",
      "collocationType",
      "alternatives",
      "example",
      "insights",
      "tags",
    ],
  },
};

export const VOCABULARY_CARD_RESPONSE_SCHEMA = {
  type: "OBJECT" as const,
  properties: {
    word: {
      type: "STRING" as const,
      description: "The vocabulary word as given.",
    },
    wordVi: {
      type: "STRING" as const,
      description: "Vietnamese translation of the word.",
    },
    sentence: {
      type: "STRING" as const,
      description: "The original sentence with the target word wrapped in <u><strong> HTML tags.",
    },
    meaning: {
      type: "STRING" as const,
      description: "A clear, concise English definition of the word as used in the sentence.",
    },
    meaningVi: {
      type: "STRING" as const,
      description: "Vietnamese translation of the English meaning.",
    },
    partOfSpeech: {
      type: "STRING" as const,
      description: "Part of speech: noun, verb, adjective, adverb, preposition, conjunction, or interjection.",
    },
    ipaUK: {
      type: "STRING" as const,
      description: "British English IPA transcription.",
    },
    ipaUS: {
      type: "STRING" as const,
      description: "American English IPA transcription.",
    },
    example: {
      type: "STRING" as const,
      description: "A natural English example sentence using the word, different from the input sentence.",
    },
    exampleVi: {
      type: "STRING" as const,
      description: "Vietnamese translation of the example sentence.",
    },
    tags: {
      type: "ARRAY" as const,
      items: { type: "STRING" as const },
      description: 'Tags, e.g. ["vocabulary", "adjective"]',
    },
  },
  required: ["word", "wordVi", "sentence", "meaning", "meaningVi", "partOfSpeech", "ipaUK", "ipaUS", "example", "exampleVi", "tags"],
};
