# AuraStudy AI — Premium AI Study Deck & Flashcard Generator

AuraStudy AI is a state-of-the-art EdTech SaaS web application that turns any study document, article, or lecture note into interactive study decks (containing 3D flip-animations, core conceptual glossary definitions, and high-yield bulleted summaries) utilizing the Google Gemini API directly inside your browser.

![Application Layout Demo](https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80) *Placeholder visual showing research-backed studying.*

## Key Features

- **Text Content Processing**: Enter or paste custom lesson notes directly into the rich text area.
- **Drag & Drop File Uploads**: Upload study documents in `.txt` format (supports files up to 2MB).
- **Interactive Retrieval Tools**:
  - **Flashcards Tab**: Generates at least 10 active-recall flashcards. Supports standard **Grid View** or a distraction-free **Study Mode** carousel with keyboard navigation (`ArrowLeft` / `ArrowRight` to navigate, `Space` or click to flip cards).
  - **Key Concepts Tab**: Extracts important vocabulary and terms, compiling them into clean definition cards.
  - **Revision Summary Tab**: condenses structural content into quick-glance bullet-pointed takeaways.
- **Dark & Light Themes**: Sleek space theme by default, with a soft light mode toggle that stores theme preferences inside the user's browser storage.
- **Direct Gemini Integration**: Uses Google's modern `gemini-2.5-flash` model with schema enforcement ensuring exact JSON structures.
- **Exports & Backups**:
  - **JSON Downloader**: Download your study deck as a structured JSON file locally.
  - **Clipboard Copier**: Copy the active tab's cards or bullets directly to your clipboard in a beautifully formatted text layout.
- **Local API Security**: Your Gemini API Key is never sent to a secondary server; it resides securely in your browser's `localStorage` and is used to talk directly to Google API endpoints.

---

## Technical Stack

- **Core Structure**: HTML5 Semantic Layout
- **Style System**: Vanilla CSS3 Custom Variables (Glassmorphic surfaces, glow effects, 3D card flipping transforms, skeletal shimmer loading animations)
- **Application Logic**: Vanilla JavaScript (ES6+ Module-free logic)
- **AI Integrations**: Gemini Content Generation API (`gemini-2.5-flash` endpoint)
- **Icon Assets**: Lucide Icons (rendered dynamically as crisp vector SVGs)

---

## Local Setup & Quickstart

Since AuraStudy AI is built strictly using frontend web technologies, there are no compilers, node servers, or bundlers required to run it locally.

### Step 1: Download or Clone the Files
Ensure you have the following files inside a single directory:
- `index.html`
- `style.css`
- `script.js`

### Step 2: Open the Application
Simply double-click the `index.html` file to run it in any modern web browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Apple Safari).

### Step 3: Configure Gemini API Key
To execute AI requests:
1. Click the **API Key Missing** badge or the **Settings (Gear)** icon in the header.
2. In the modal, follow the link to [Google AI Studio](https://aistudio.google.com/) to obtain a free API key.
3. Paste the key into the input field and click **Save Changes**. The status indicator will turn green ("API Key Active").

### Step 4: Generate Your First Deck
1. Paste text in the textarea or drag & drop a study text file.
2. Click **Generate Study Deck**.
3. Study using the tabs!

---

## API Output Schema

AuraStudy AI requests and guarantees (via Gemini schema specification) the following JSON response payload format:

```json
{
  "flashcards": [
    {
      "question": "What is the primary function of Mitochondria?",
      "answer": "Often referred to as the powerhouse of the cell, its primary function is to generate chemical energy in the form of ATP through cellular respiration."
    }
  ],
  "keyConcepts": [
    {
      "term": "ATP (Adenosine Triphosphate)",
      "definition": "The primary energy carrier molecule used by cells to perform biological work."
    }
  ],
  "revisionCards": [
    "Mitochondria convert oxygen and nutrients into ATP.",
    "They contain their own maternal DNA separate from the cell nucleus."
  ]
}
```
