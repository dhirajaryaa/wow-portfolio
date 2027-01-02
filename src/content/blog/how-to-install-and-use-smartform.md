---
title: "SmartForm v2.0: How to Install It Manually and Use It"
date: "2027-01-02"
description: "A practical guide to SmartForm v2.0 — installing it on Firefox or manually on Chrome/Chromium, connecting free or local AI models, using profiles and built-in temp mail, and what it intentionally skips."
tags: ["smartform", "browser extension", "developer tools", "openrouter", "ollama", "privacy"]
published: true
---

Filling the same signup forms, contact pages, and test forms again and again gets boring fast.

When you are building or testing web apps, it is even worse. You end up typing fake names, random addresses, and disposable emails ten times a day just to test one flow.

So I built [**SmartForm**](https://smartform.dhirajarya.in/), a privacy-first AI browser extension that detects empty form fields and fills them with context-aware data while keeping you in control of the final submit.

Right now SmartForm v2.0 is live on [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/smartform-auto-filler/). The Chrome Web Store listing is still coming soon, which means Chrome and Chromium users need to install it manually for now.

This post covers both ways to install it, how to set it up, and how I actually use it.

<Callout type="tip">
    If you just want to see it in action first, I recorded a short walkthrough on [YouTube](https://www.youtube.com/watch?v=Wan9QWfXF-Y).
</Callout>

## What SmartForm does

SmartForm v2.0 is a full redesign around four simple ideas:

- **One-click form filling:** Right-click any field or page and pick **Fill with SmartForm**.
- **Multiple profiles:** Save separate local personas for work, personal signups, or QA testing, and switch between them from the popup header. You also get a built-in **Random Data** mode for fresh, timezone-aware sample details on every fill.
- **Free or local AI:** Use **OpenRouter Free** (`:free` models) or connect any OpenAI-compatible local or custom endpoint like **Ollama** or **LM Studio**.
- **Built-in temp mail:** A persistent `@grabmail.io` inbox right inside the extension so you can fill signup emails and read verification messages without leaving the tab.

There is no backend, no account, no database, no analytics, and no telemetry. Your profiles, provider settings, API keys, and temp mail state stay in `browser.storage.local`.

## How to install SmartForm

### Option 1: Firefox (easiest)

If you use Firefox, you do not need to install anything manually.

1. Open [SmartForm Auto Filler on Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/smartform-auto-filler/).
2. Click **Add to Firefox** and confirm the prompt.
3. Pin the SmartForm icon to your toolbar so it is easy to reach.

### Option 2: Manual install on Chrome, Brave, Edge, or Chromium

Until the Chrome Web Store listing is live, you can load the release build directly in under a minute.

1. Go to the [SmartForm v2.0.0 release on GitHub](https://github.com/dhirajaryaa/smartform/releases/tag/2.0.0).
2. Download [`smart-form-filler-2.0.0-chrome.zip`](https://github.com/dhirajaryaa/smartform/releases/download/2.0.0/smart-form-filler-2.0.0-chrome.zip).
3. Extract the ZIP file into a folder you plan to keep (for example, `~/Extensions/smartform`).
4. Open your browser's extensions page:
   - Chrome: `chrome://extensions/`
   - Brave: `brave://extensions/`
   - Edge: `edge://extensions/`
5. Turn on **Developer mode** (usually in the top-right corner).
6. Click **Load unpacked** and select the extracted folder (the one that contains `manifest.json`).
7. Pin **SmartForm** to your toolbar.

<Callout type="note">
    Do not delete or move the extracted folder after loading it. Chromium reads unpacked extensions directly from that folder on disk.
</Callout>

### Option 3: Manual temporary install on Firefox

If you want to test an unreleased or custom build on Firefox instead of the store version:

1. Download [`smart-form-filler-2.0.0-firefox.zip`](https://github.com/dhirajaryaa/smartform/releases/download/2.0.0/smart-form-filler-2.0.0-firefox.zip) from the [v2.0.0 release](https://github.com/dhirajaryaa/smartform/releases/tag/2.0.0) and extract it.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on**.
4. Select `manifest.json` inside the extracted folder.

Firefox removes temporary add-ons when you close the browser, so for everyday use stick with the [signed add-on](https://addons.mozilla.org/en-US/firefox/addon/smartform-auto-filler/).

### Option 4: Build from source

If you want to inspect the code or build it yourself, the repo is open source under the MIT License at [github.com/dhirajaryaa/smartform](https://github.com/dhirajaryaa/smartform).

You do not need any `.env` file to build or run it.

```bash
git clone https://github.com/dhirajaryaa/smartform.git
cd smartform
bun install

# Production builds
bun run build          # Chrome MV3 -> dist/chrome-mv3
bun run build:firefox  # Firefox MV2 -> dist/firefox-mv2
```

If you prefer `pnpm`, the same scripts work there too. You can also run `bun run compile` for type-checking, or `bun run zip` and `bun run zip:firefox` to create release archives.

Once built:

- For Chrome/Chromium, click **Load unpacked** in `chrome://extensions/` and pick `dist/chrome-mv3`.
- For Firefox, click **Load Temporary Add-on** in `about:debugging#/runtime/this-firefox` and pick `dist/firefox-mv2/manifest.json`.

## How to set it up and use it

On a fresh install, SmartForm opens a welcome page showing your current provider and profile status. You can reopen it anytime from Settings.

Click the SmartForm icon in your toolbar to open the popup. It has four tabs: **Home**, **Profiles**, **Mail**, and **Settings** (you can also switch tabs with the Arrow keys, Home, and End).

### 1. Pick an AI provider in Settings

Open the **Settings** tab and choose between two options. Each provider keeps its own saved config, so you can switch back and forth without re-entering details.

#### OpenRouter Free

- Paste your OpenRouter API key.
- Leave the model on `openrouter/free` (recommended — it automatically routes to an available free model), or pick a specific `:free` model from the dropdown.
- Click **Refresh** to pull the latest live `:free` catalog, or switch to **Custom ID** if you want to type a model ID directly. (SmartForm warns you if an ID does not end with `:free` so you do not accidentally hit a paid model.)

#### Custom / Local (Ollama, LM Studio, or BYOK)

- Click the **Ollama** (`http://localhost:11434/v1`) or **LM Studio** (`http://localhost:1234/v1`) quick preset, or enter any OpenAI-compatible `/chat/completions` base URL.
- Leave the API key blank for local servers, or add one if your endpoint requires it.
- Click **Fetch /models** to list available models from your server, or type your Model ID directly.

<Callout type="warn">
    If browser extension requests to local Ollama get blocked by CORS, start Ollama with `OLLAMA_ORIGINS=*`.
</Callout>

After filling in your provider details, click **Test connection** to make sure everything responds before you try filling a form.

### 2. Choose or create a profile

Open the **Profiles** tab:

- **Random Data** is built in and selected by default. It generates fresh, realistic details on every fill.
- Click **New** to save your own profile (like Work, Personal, or QA Testing). Give it a name, color tag, and whatever details you usually enter — name, email, phone, address, company, role, or bio.
- For each custom profile, you can either set a default email or check **Use temp mail**. Leaving the email blank falls back to your temp mail address.
- Use **Edit**, **Duplicate**, or **Delete** on any custom profile. To switch profiles quickly later, just use the active profile pill in the popup header.

### 3. Use the built-in Temp Mail inbox

Open the **Mail** tab to manage your `@grabmail.io` address:

- Copy the generated address, generate a new random one, or customize the username under **Settings → Temp mail name**.
- Keep **Auto-fill email** turned on if you want SmartForm to drop your temp address straight into detected email fields without making an AI call.
- The inbox auto-refreshes every 5 seconds while the **Mail** tab is open, and you can refresh manually, read messages inside the popup, delete individual emails, or clear the whole inbox.

Incoming HTML emails are converted to sanitized Markdown before rendering — no raw `innerHTML`, hidden trackers, or unsafe scripts.

### 4. Fill a form

Once your provider and profile are ready:

1. Open any webpage with a form.
2. Right-click on a field (or anywhere on the page).
3. Click **Fill with SmartForm**.

A subtle border beam highlights the active form while it runs, and status toasts appear in a Shadow DOM overlay so page styles do not break them.

## What fields it supports

SmartForm detects visible, empty elements across:

- `input` (`text`, `email`, `tel`, `number`, `url`, `date`)
- `textarea`
- `select` (when no non-default option is already selected)
- `contenteditable` and `[role="textbox"]`

It also works on form-less SPAs and **Google Forms** (around 80% support for short answer, paragraph, and aria-labeled questions). Custom UI widgets and multi-step validations may still need a quick manual check.

## What SmartForm does not do

A few things are intentionally off-limits:

- **It never auto-submits forms.** SmartForm fills empty fields and stops. You always review the values and hit submit yourself.
- **It skips sensitive and filled fields.** Hidden, disabled, readonly, already-filled, `password`, `file`, and payment/card fields (`card-number`, `cvv`, `cc-*` autocomplete tokens, and similar) are left untouched.
- **It does not send your whole page to an API.** Only your active profile and the empty field labels from the current form go to the AI endpoint you picked.
- **It protects against accidental spam clicks.** Per-tab and per-form in-flight locks, a 4-second refill cooldown, and a client-side rate limiter (`429` `Retry-After` backoff for cloud AI and GrabMail) keep things steady. Local endpoints bypass the cloud limits.

## Links

- **Website:** [smartform.dhirajarya.in](https://smartform.dhirajarya.in/)
- **Firefox Add-ons:** [SmartForm Auto Filler](https://addons.mozilla.org/en-US/firefox/addon/smartform-auto-filler/)
- **GitHub & Releases:** [dhirajaryaa/smartform](https://github.com/dhirajaryaa/smartform) · [v2.0.0 release](https://github.com/dhirajaryaa/smartform/releases/tag/2.0.0)
- **Demo Video:** [Watch on YouTube](https://www.youtube.com/watch?v=Wan9QWfXF-Y)
- **Project Overview:** [SmartForm on my projects page](/projects#smartform)

If you try it out on Chrome or Firefox and run into a weird form that does not fill properly, open an issue on GitHub or let me know — that is the easiest way for me to improve field detection next.
