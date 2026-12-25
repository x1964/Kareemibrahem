# Kareem Ibrahem — Portfolio

Personal portfolio of **Kareem Ibrahem**, a full-stack developer building modern web products and AI-powered digital experiences.

🌐 **Live:** [kareem-iota.vercel.app](https://kareem-iota.vercel.app/)

## Features

- **Fully bilingual** — Arabic-first RTL and English LTR, with a persisted language toggle across every page
- **Cinematic motion** — first-visit intro curtain, Lenis smooth scrolling, GSAP scroll-triggered reveals, word-by-word heading masks, 3D card/portrait tilt, aurora backdrops, film grain, cursor glow, marquee, magnetic buttons, and staggered section animations (all `prefers-reduced-motion` safe)
- **AI portfolio assistant** — a floating, bilingual chat guide (`POST /api/assistant`) that answers visitor questions about Kareem's work, skills, and contact options using any OpenAI-compatible provider, with a built-in local fallback when no API key is set. It greets visitors when the site opens and supports two-way **voice conversation** (speech-to-text + spoken replies) where the browser supports the Web Speech API
- **Project case studies** — detailed `/projects/[slug]` pages in both languages
- **Project intake** — a guided 6-step questionnaire (5 questions + review) at `/start` for freelance/project inquiries
- **Contact forms** — client-side submission via Web3Forms with `mailto:` fallback
- **SEO ready** — sitemap, robots.txt, Open Graph metadata, canonical URLs

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack) + React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Animation:** GSAP + ScrollTrigger, Lenis, Motion
- **Fonts:** Manrope (Latin display/body), JetBrains Mono (labels), Thmanyah Serif Display (Arabic, local `next/font/local`)
- **Forms:** Web3Forms
- **AI assistant:** OpenAI-compatible Chat Completions (streaming) via a Next.js Route Handler; system prompt and offline answers generated from the portfolio data

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` | Web3Forms key for contact/intake forms (get one free at [web3forms.com](https://web3forms.com)) |
| `NEXT_PUBLIC_SITE_URL` | Production domain for canonical URLs, sitemap, and Open Graph |
| `AI_API_KEY` | Server-only key for the portfolio AI assistant — any OpenAI-compatible provider works (OpenAI, OpenRouter, Groq, Gemini, DeepSeek, …) |
| `AI_BASE_URL` | Optional override for the provider base URL (defaults to `https://api.openai.com/v1` when `AI_API_KEY` is used) |
| `AI_MODEL` | Optional override for the model (default `gpt-4o-mini`) |
| `GEMINI_API_KEY` / `GOOGLE_GENERATIVE_AI_API_KEY` | Server-only Google Gemini key (uses Google's OpenAI-compatible endpoint) |
| `GEMINI_MODEL` | Optional Gemini model override (default `gemini-2.5-flash`, used when `AI_MODEL` is unset) |

Without the Web3Forms key, forms fall back to opening the visitor's email client.

Without an AI key, the assistant still works in **local mode**: it answers from the portfolio knowledge base built in `src/lib/ai-knowledge.ts`. You can also provide `OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `GEMINI_API_KEY` (or `GOOGLE_GENERATIVE_AI_API_KEY`), or `DEEPSEEK_API_KEY` directly — the route picks the first available key and a matching default base URL/model (override with `AI_BASE_URL` / `AI_MODEL` / `GEMINI_MODEL`).

> AI keys are read only on the server (`src/app/api/assistant/route.ts`). Never prefix them with `NEXT_PUBLIC_`.

### AI assistant

- **Endpoint:** `POST /api/assistant` accepts `{ messages: [{ role, content }], locale }` and responds with plain text. With a provider key it streams tokens from `{AI_BASE_URL}/chat/completions`; otherwise — or if the provider fails — it answers locally, and responses are marked with the `X-Assistant-Mode` header (`ai`, `local`, or `fallback`).
- **Grounding:** the system prompt is generated at request time from `src/lib/site.ts`, `src/data/projects.ts`, `src/data/projects.ar.ts`, and `src/data/skills.ts`, so edits to the portfolio content flow into the assistant automatically.
- **Tone:** replies are formal and professional; Arabic answers are always written in clear Modern Standard Arabic (no dialect or slang) with no emojis, even when the visitor writes in Egyptian Arabic.
- **Limits:** last 12 messages / 12k characters of history, 1,500 characters per message, and a best-effort 20 requests/minute per IP.
- **Widget:** `src/components/ai/PortfolioAssistant.tsx` is mounted in `src/app/layout.tsx`, respects the active locale (RTL/LTR) and `prefers-reduced-motion`, renders internal links and emails in replies as clickable links, and shows a "Local mode" badge when no provider key is configured.
- **Greeting & voice:** on the first visit of a browser session the assistant opens with a bilingual welcome (spoken automatically when the browser allows it, with a "Play welcome message" button as a fallback) and shows suggested questions. Visitors can talk to it via the microphone button (`SpeechRecognition` / `webkitSpeechRecognition`, `ar-EG` / `en-US`, Chrome/Edge/Safari) and replies are read aloud with `speechSynthesis`; the speaker toggle in the header mutes/unmutes spoken replies. Browsers without voice-input support keep the text chat working and show a short notice when the mic is pressed.

## Scripts

```bash
npm run dev        # Start dev server
npm run build      # Production build
npm run lint       # ESLint
npm run typecheck  # TypeScript type check
npm run start      # Serve production build
node scripts/make-resume.mjs       # Regenerate public/resume.pdf
node scripts/make-brand-assets.mjs # Regenerate portrait, icons, and og-image.png
```

## Project Structure

```
src/
  app/            # Routes: home, /projects/[slug], /start, /api/assistant, SEO files
  components/
    sections/     # Page sections (Hero, About, Work, Contact, ...)
    projects/     # Project case study article
    ai/           # Floating AI portfolio assistant widget
    animations/   # Smooth scroll (Lenis + GSAP ticker)
    ui/           # Shared primitives (Button, Reveal, Marquee, ...)
    layout/       # Navbar, Footer
  data/           # Site content + project data (EN/AR)
  lib/            # i18n, GSAP setup, scroll helpers, site config, AI knowledge base
public/
  images/         # Graded portrait, favicons, og-image (generate via make-brand-assets.mjs)
  resume.pdf      # Generated by scripts/make-resume.mjs
```

> `public/images/portrait-original.webp` is the untouched source photo; `portrait.webp`, the icons, and `og-image.png` are generated from it by `scripts/make-brand-assets.mjs`.

---

© Kareem Ibrahem — [GitHub](https://github.com/x1964) · [LinkedIn](https://www.linkedin.com/in/kereemibrahem)
