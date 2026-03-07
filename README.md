# 👁️‍🗨️ oneword — Bible Speed Reader

![oneword social preview](./static/og.png)

A Bible speed reader web app using RSVP (Rapid Serial Visual Presentation) with
ORP (Optimal Recognition Point) alignment, similar to Spritz.

## What is this?

**oneword** is a speed reading practice tool that displays one word at a time at
a fixed focal point. This technique allows you to read significantly faster than
traditional methods by eliminating eye movement—your eyes never need to scan
across a page.

This tool is designed for:

- **Building reading speed** with familiar Scripture passages
- **Practice and fluency**—supplementing, not replacing, regular Bible study
- **Review and exposure**—covering chapters quickly to get the "big picture"

Speed reading is a skill that improves with practice. Start slow (200-300 WPM)
and gradually increase as you become comfortable with the format.

## Why "oneword"?

The name has a dual meaning:

1. **Technical** — The app displays only **one word at a time** using RSVP
   (Rapid Serial Visual Presentation). By presenting words sequentially at a
   fixed focal point, your eyes don't need to scan across a page, enabling
   significantly faster reading speeds.

2. **Spiritual** — The content is **God's Word** — the Holy Scriptures. The
   Bible is divinely inspired, "God-breathed" and useful for teaching, rebuking,
   correcting and training in righteousness (2 Timothy 3:16). In the beginning
   was the Word, and the Word was with God, and the Word was God (John 1:1). As
   **Craig Groeschel** says, "The more you're in the Word, the more the Word
   gets in you." This tool is designed to help you engage with Scripture more
   efficiently, building familiarity and fluency with God's Word.

> **Note:** This tool is meant to supplement, not replace, actual Bible study.
> Speed reading is great for exposure and review, but deep understanding comes
> from slow, reflective study of Scripture.

## How It Works

### RSVP (Rapid Serial Visual Presentation)

Instead of reading lines of text left-to-right, RSVP displays words one at a
time in rapid succession. This eliminates:

- **Saccades**—the small jumps your eyes make between words
- **Regression**—unconscious re-reading of previous words
- **Line breaks**—the time-consuming return sweep to the next line

### ORP (Optimal Recognition Point)

Every word has an "optimal recognition point"—the specific character where your
brain most efficiently processes the word. The ORP varies by word length:

| Word Length | ORP Position    |
| ----------- | --------------- |
| 1-5 chars   | 2nd character   |
| 6-9 chars   | 3rd character   |
| 10-13 chars | 4th character   |
| 14+ chars   | ~1/4 from start |

oneword highlights this ORP character in red and pins it to the same horizontal
position, allowing your eyes to remain completely still while reading.

### Pause Timing

Natural reading has rhythm—we pause briefly after commas, longer after periods.
oneword replicates this with automatic pause multipliers:

- **1.0x** — base timing (most words)
- **1.3x** — after commas
- **1.6x** — after periods, exclamation marks, question marks, colons,
  semicolons
- **2.0x** — at verse boundaries (helps track progress)

_All pauses (including verse boundaries) respect the "Smart pauses" toggle._

## Features

- **ORP Alignment**: Each word displays with the optimal recognition point
  highlighted in red and pinned to the same position
- **Adjustable Speed**: Control reading speed from 0 to 1500 WPM (0 = paused
  manual mode)
- **Multiple Translations**: Access to numerous Bible translations via the
  HelloAO API
- **Chapter Ranges**: Read multiple chapters in one session
- **Keyboard Shortcuts**: Full keyboard control for hands-free operation
- **Pause Multipliers**: Natural reading rhythm with longer pauses after
  punctuation (toggleable)
- **Verse Boundaries**: Automatic pause between verses for better comprehension
  (toggleable)
- **Fullscreen Mode**: Distraction-free reading with tap-to-play/pause
- **Progress Scrubbing**: Click anywhere on the progress bar to jump to a
  position
- **Mobile Responsive**: Works on all screen sizes
- **Shareable URLs**: All settings persist in URL parameters for easy sharing

## Tech Stack

- **Runtime**: Deno
- **Framework**: Fresh (https://fresh.deno.dev)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS (built-in Fresh plugin)
- **API**: HelloAO Bible API (https://bible.helloao.org)

## Getting Started

### Prerequisites

Install Deno: https://docs.deno.com/runtime/getting_started/installation

### Development

Start the development server:

```bash
deno task dev
```

The app will be available at `http://localhost:5173`

### Build

Build for production:

```bash
deno task build
```

## Keyboard Shortcuts

| Key     | Action                        |
| ------- | ----------------------------- |
| `Space` | Play/Pause                    |
| `←`     | Skip back 1 word              |
| `→`     | Skip forward 1 word           |
| `↑`     | Increase speed (snaps to ×25) |
| `↓`     | Decrease speed (snaps to ×25) |
| `Esc`   | Exit fullscreen mode          |

## Navigation Buttons

- **`<<`** — Seek back 10 words
- **`<`** — Previous word
- **`>`** — Next word
- **`>>`** — Seek forward 10 words

## URL Parameters

All settings are saved in the URL for easy sharing:

| Parameter     | Description         | Example            |
| ------------- | ------------------- | ------------------ |
| `translation` | Translation ID      | `?translation=BSB` |
| `book`        | Book ID             | `?book=GEN`        |
| `start`       | Start chapter       | `?start=1`         |
| `end`         | End chapter         | `?end=3`           |
| `speed`       | Words per minute    | `?speed=500`       |
| `guide`       | Show ORP guide line | `?guide=true`      |
| `pauses`      | Smart pauses        | `?pauses=true`     |

Example URL to read Genesis 1-3 at 500 WPM:

```
https://your-site.com/?translation=BSB&book=GEN&start=1&end=3&speed=500
```

## Project Structure

```
oneword/
├── components/          # Preact components (server-side rendered)
│   ├── WordDisplay.tsx  # Word display with ORP highlight
│   ├── Navigator.tsx    # Translation, book, chapter dropdowns
│   └── Controls.tsx     # Play/pause, WPM slider, progress
├── islands/
│   ├── ReaderIsland.tsx      # Main interactive state and playback logic
│   └── WordDisplayIsland.tsx # Interactive word display component
├── hooks/
│   └── usePlaybackControls.ts # Custom hook for playback control handlers
├── routes/
│   ├── _app.tsx         # App layout with global styles
│   ├── index.tsx        # Home page
│   └── api/             # API proxy routes
│       ├── translations.ts
│       ├── books.ts
│       └── chapter.ts
├── lib/
│   ├── types.ts           # TypeScript interfaces
│   ├── bible-api.ts       # HelloAO API client
│   ├── orp.ts             # ORP calculation utilities
│   ├── orp.test.ts        # Tests for ORP utilities
│   ├── navigation.ts      # Navigation utilities
│   └── navigation.test.ts # Tests for navigation
└── static/                # Static assets
```

## License

This project is licensed under the MIT License - see the
[LICENSE.md](LICENSE.md) file for details.

The favicon is derived from [Twemoji](https://github.com/twitter/twemoji),
licensed under CC-BY 4.0.

## Acknowledgments

- Bible data provided by [HelloAO](https://bible.helloao.org)
- Built with [Fresh](https://fresh.deno.dev)
- Inspired by [Spritz](https://www.spritz.com/)
- Favicon downloaded from [Favicon.io](https://favicon.io)
