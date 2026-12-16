<p align="center">
  <img src="icons/icon128.png" alt="Askly icon" width="96" />
</p>

<h1 align="center">Askly</h1>

<p align="center">
  <strong>Select text and interact with AI seamlessly.</strong>
</p>

<p align="center">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-4F46E5?logo=googlechrome" />
  <img alt="Version" src="https://img.shields.io/badge/version-1.0.0-blue" />
  <img alt="Providers" src="https://img.shields.io/badge/AI%20providers-3-7C3AED" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-green" />
</p>

Askly (previously known in-app as **Contextual AI**) is a Chrome extension that lets you ask an AI about any text you select on a webpage — no copy/paste, no tab switching. Select text, click the ✦ bubble, and chat from a draggable panel. History syncs to a full-page dashboard.

---

## Table of Contents

- [Features](#features)
- [Installation](#installation)
- [Configuration (API Key)](#configuration-api-key)
- [Usage](#usage)
- [Keyboard Shortcut](#keyboard-shortcut)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Known Limitations](#known-limitations)
- [License](#license)

---

## Features

- **Selection bubble** — select any text on any page and a ✦ button appears below the selection.
- **Draggable AI panel** (380×450) with automatic **context injection**: the selected text is sent along with your question.
- **Quick actions** — `Explain`, `Summarize`, `Translate`, `Rewrite` in one click, plus free-form chat (`Ask anything...`).
- **Three AI providers** — Gemini (default), OpenRouter, and Hugging Face; each with its own API key and model.
- **Full-page dashboard** — history sidebar, per-session chat with source URL, and **Export / Import / Clear All** for your data.
- **Light & Dark theme** — shared across panel, dashboard, and settings, updating live.
- **Markdown rendering** in AI replies (bold, lists, paragraphs).
- **Local-first storage** — conversations in IndexedDB, settings in `chrome.storage.local`.

---

## Installation

Askly is not yet on the Chrome Web Store — install it as an unpacked extension:

```bash
git clone https://github.com/malvinjauhari/Askly.git
cd Askly
```

1. Open `chrome://extensions` in Chrome.
2. Toggle **Developer mode** on (top right).
3. Click **Load unpacked** and select the `Askly` folder.
4. The ✦ icon appears in the toolbar — click it to open **Settings**.

> After pulling updates, press the reload (↻) button on the extension card.

---

## Configuration (API Key)

Askly needs one AI provider API key. Open **Settings** (toolbar icon) and fill in at least the provider you chose as **Default Provider**.

| Provider | Default Model | Get an API key |
|---|---|---|
| **Gemini** (Recommended) | `gemini-2.5-flash` | https://aistudio.google.com/apikey |
| **OpenRouter** | `openrouter/free` | https://openrouter.ai/keys |
| **Hugging Face** | `meta-llama/Llama-3.2-3B-Instruct` | https://huggingface.co/settings/tokens |

Steps:

1. Pick a **Theme** (`Light` / `Dark`) and a **Default Provider**.
2. Paste your **API Key** into the matching card (leave unused providers empty).
3. Optionally change the **Model** — if left empty, the default model is used.
4. Click **Save Configuration** — you should see `Settings saved successfully.`

> ⚠️ **Security note:** API keys are stored in plaintext in `chrome.storage.local` on your machine only. Never commit keys to git, never share your screen while the Settings page is open, and revoke keys immediately if leaked.

---

## Usage

1. **Select text** anywhere on a page → a ✦ bubble appears below the selection.
2. **Click the bubble** → the AI panel opens with a snippet of your selection as context.
3. Pick a **quick action** (`Explain`, `Summarize`, `Translate`, `Rewrite`) **or** type your own question and press `Enter`.
4. Click **⇱** (`Open in New Tab`) to continue the same conversation in the full-page dashboard.
5. In the dashboard, use **Export** / **Import** / **Clear All** to manage your history.

---

## Keyboard Shortcut

| Action | Windows / Linux | macOS |
|---|---|---|
| Open AI Panel for selected text | `Ctrl+Shift+A` | `⌘ + Shift + A` |

> Note: the shortcut is declared in the manifest but its listener is not wired up yet — see [Known Limitations](#known-limitations).

---

## Project Structure

```
Askly/
├── manifest.json           # MV3 manifest (permissions, commands, icons)
├── background/
│   ├── background.js       # Service worker: message routing, panel opening
│   ├── providers.js        # Gemini / OpenRouter / Hugging Face adapters
│   └── storage.js          # Settings defaults + IndexedDB conversation store
├── content/
│   ├── content.js          # Selection bubble + draggable AI panel (Shadow DOM)
│   └── ui.css              # Panel styles (web-accessible)
├── dashboard/
│   ├── dashboard.html      # Full-page history & chat
│   ├── dashboard.js        # Session list, export/import/clear, direct API calls
│   └── dashboard.css
├── options/
│   ├── options.html        # Settings page (title: AI Settings)
│   ├── options.js          # Load/save settings
│   └── options.css
└── icons/                  # icon16.png, icon48.png, icon128.png
```

---

## Tech Stack

- **Chrome Extension Manifest V3** (ES module service worker)
- **Vanilla JavaScript** — no frameworks, no build step
- **Shadow DOM** for an isolated, conflict-free overlay
- **IndexedDB** for conversations · **chrome.storage.local** for settings
- **CSS custom properties** for shared light/dark theming

---

## Known Limitations

- **Keyboard shortcut** (`Ctrl+Shift+A`) is declared in `manifest.json` but no `chrome.commands.onCommand` listener exists yet, so it has no effect.
- The `contextMenus` permission is declared but no right-click menu is implemented.
- No Chrome Web Store listing — install via **Load unpacked**.
- Responses are not streamed; markdown support covers bold/lists/paragraphs only.
- API keys are stored unencrypted (local machine only).

---

## License

MIT. The license file has not been added to the repository yet.
