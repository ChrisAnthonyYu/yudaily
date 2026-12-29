# YǔDaily (语 Daily)

Speaking-first Simplified Mandarin (`zh-CN`) learning app designed as an offline-ready PWA for iPhone, iPad, and desktop.

> **Scope:** Simplified Chinese and standard Mainland Putonghua (HSK 1–9).

## Tech Stack

- **UI:** React 19 + Vite 6 + TypeScript + Tailwind CSS v4
- **Offline / Install:** PWA (`manifest.json` + Workbox Service Worker)
- **Audio:** Python + `edge-tts` (`zh-CN-XiaoxiaoNeural`, `zh-CN-YunxiNeural`)
- **AI Tutor (Optional):** Client-side Gemini API key stored locally in browser `localStorage`

## Getting Started

```bash
npm install
npm run dev
```

Build for production (generates the PWA Service Worker in `dist/`):

```bash
npm run build
npm run preview
```

## Roadmap

- [x] **Phase 1:** App foundation, design system, custom **Yǔ (语)** logo & icons, Light/Dark mode, responsive iPhone/iPad navigation, offline Service Worker
- [ ] **Phase 2:** HSK 1 curriculum JSON (`data/curriculum/hsk1.json`) & Mainland Mandarin audio script (`scripts/generate_audio.py`)
- [ ] **Phase 3:** Interactive 4-step lesson player (listen/record/compare), SRS Review, and mini-games
- [ ] **Phase 4:** Optional Gemini AI Tutor roleplay & pronunciation coaching + free HTTPS deployment
- [ ] **Phase 5:** Scale curriculum packs to HSK 2–9
