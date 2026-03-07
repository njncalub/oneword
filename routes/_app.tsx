import { define } from "../utils.ts";

export default define.page(function App(props) {
  const { Component } = props;

  return (
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />

        {/* Meta description for SEO */}
        <meta
          name="description"
          content="Read the Bible faster with RSVP speed reading. One word at a time, no eye movement needed. Adjustable speed from 0-1500 WPM."
        />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="oneword — Bible Speed Reader" />
        <meta
          property="og:description"
          content="Read the Bible faster with RSVP speed reading. One word at a time, no eye movement needed. Adjustable speed from 0-1500 WPM."
        />
        <meta property="og:image" content="/og.png" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="oneword — Bible Speed Reader" />
        <meta
          name="twitter:description"
          content="Read the Bible faster with RSVP speed reading. One word at a time, no eye movement needed. Adjustable speed from 0-1500 WPM."
        />
        <meta name="twitter:image" content="/og.png" />

        {/* Favicon */}
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
        <style>{`
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }

          html {
            font-family: 'JetBrains Mono', monospace;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }

          body {
            background-color: #0a0a0a;
            color: #f5f5f5;
            min-height: 100vh;
            overflow-x: hidden;
          }

          /* App container */
          .app-container {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            padding: 1rem;
          }

          /* Reader container */
          .reader-container {
            max-width: 1200px;
            margin: 0 auto;
            width: 100%;
            display: flex;
            flex-direction: column;
            gap: 2rem;
          }

          /* Error banner */
          .error-banner {
            background-color: #3f1a1a;
            border: 1px solid #7f1d1d;
            color: #fca5a5;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
          }

          .error-dismiss {
            background: none;
            border: none;
            color: #fca5a5;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0;
            width: 1.5rem;
            height: 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .error-dismiss:hover {
            color: #fff;
          }

          /* Navigator */
          .navigator {
            width: 100%;
          }

          .navigator-row {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
          }

          .navigator-field {
            flex: 1;
            min-width: 200px;
          }

          .navigator-field-small {
            flex: 0 0 auto;
            min-width: 80px;
          }

          .navigator-label {
            display: block;
            font-size: 0.75rem;
            color: #6b7280;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 0.5rem;
          }

          .navigator-select {
            width: 100%;
            padding: 0.75rem 1rem;
            background-color: #1a1a1a;
            border: 1px solid #2a2a2a;
            border-radius: 0.5rem;
            color: #f5f5f5;
            font-size: 0.875rem;
            cursor: pointer;
            transition: border-color 0.2s, box-shadow 0.2s;
          }

          .navigator-select:hover {
            border-color: #3a3a3a;
          }

          .navigator-select:focus {
            outline: none;
            border-color: #ef4444;
            box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
          }

          .navigator-select:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          /* Custom select wrapper with icon */
          .navigator-select-wrapper {
            position: relative;
            display: flex;
            align-items: center;
          }

          .navigator-select-wrapper .navigator-select {
            padding-right: 2.5rem;
            appearance: none;
            -webkit-appearance: none;
            -moz-appearance: none;
          }

          .navigator-select-icon {
            position: absolute;
            right: 0.75rem;
            pointer-events: none;
            color: #6b7280;
            transition: color 0.2s;
          }

          .navigator-select-wrapper:hover .navigator-select-icon {
            color: #9ca3af;
          }

          .navigator-select:focus + .navigator-select-icon {
            color: #ef4444;
          }

          /* Word display wrapper */
          .word-display-wrapper {
            width: 100%;
          }

          /* Word display container */
          .word-display-container {
            width: 100%;
            background-color: #0a0a0a;
            border: 1px solid #1a1a1a;
            border-radius: 1rem;
            padding: 2rem 1rem;
            min-height: 200px;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            overflow: hidden;
          }

          .word-display-inner {
            position: relative;
            width: 100%;
            max-width: 800px;
            min-height: 8rem;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          /* Fullscreen toggle button */
          .fullscreen-toggle {
            position: absolute;
            top: 1rem;
            right: 1rem;
            width: 2.5rem;
            height: 2.5rem;
            background-color: #1a1a1a;
            border: 1px solid #2a2a2a;
            border-radius: 0.5rem;
            color: #6b7280;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10;
          }

          .fullscreen-toggle:hover {
            background-color: #2a2a2a;
            border-color: #3a3a3a;
            color: #9ca3af;
          }

          .fullscreen-toggle:active {
            transform: scale(0.95);
          }

          .fullscreen-toggle.active {
            background-color: #ef4444;
            border-color: #ef4444;
            color: #0a0a0a;
          }

          .fullscreen-toggle.active:hover {
            background-color: #dc2626;
            border-color: #dc2626;
          }

          /* Fullscreen pause button */
          .fullscreen-pause-btn {
            position: absolute;
            bottom: 2rem;
            left: 50%;
            transform: translateX(-50%);
            width: 4rem;
            height: 4rem;
            background-color: rgba(26, 26, 26, 0.9);
            backdrop-filter: blur(8px);
            border: 1px solid rgba(239, 68, 68, 0.3);
            border-radius: 50%;
            color: #ef4444;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10;
          }

          .fullscreen-pause-btn:hover {
            background-color: rgba(239, 68, 68, 0.1);
            border-color: rgba(239, 68, 68, 0.5);
            transform: translateX(-50%) scale(1.05);
          }

          .fullscreen-pause-btn:active {
            transform: translateX(-50%) scale(0.95);
          }

          .fullscreen-pause-btn:disabled {
            opacity: 0.3;
            cursor: not-allowed;
          }

          .fullscreen-pause-btn:disabled:hover {
            transform: translateX(-50%);
          }

          /* Word grid for ORP alignment - JavaScript-calculated positioning */
          .word-grid {
            position: relative;
            width: 100%;
            min-height: 8rem;
            font-size: clamp(2.5rem, 8vw, 6rem);
            font-weight: 400;
            line-height: 1.2;
            z-index: 2;
          }

          /* Invisible measurement spans - used for JavaScript calculations */
          .word-before-measure,
          .word-orp-measure {
            position: absolute;
            visibility: hidden;
            pointer-events: none;
            font-size: inherit;
            font-weight: inherit;
          }

          .word-before-measure {
            color: #f5f5f5;
          }

          .word-orp-measure {
            color: #ef4444;
            font-weight: 700;
          }

          /* Word container - positioned at 20% with calculated offset */
          .word-container {
            position: absolute;
            top: 50%;
            white-space: nowrap;
            z-index: 3;
          }

          /* ORP guide line - FIXED at 20% from left edge */
          .orp-guide-line {
            position: absolute;
            left: 20%;
            top: 0;
            bottom: 0;
            width: 2px;
            transform: translateX(-50%);
            background: linear-gradient(
              to bottom,
              transparent,
              rgba(239, 68, 68, 0.3) 20%,
              rgba(239, 68, 68, 0.3) 80%,
              transparent
            );
            z-index: 1;
          }

          /* Visible word parts */
          .word-before {
            color: #f5f5f5;
          }

          .word-orp {
            color: #ef4444;
            font-weight: 700;
          }

          .word-after {
            color: #f5f5f5;
          }

          /* Placeholder cursor */
          .placeholder-cursor {
            font-size: 4rem;
            color: #ef4444;
            animation: blink 1s step-end infinite;
          }

          @keyframes blink {
            50% {
              opacity: 0;
            }
          }

          /* Controls */
          .controls {
            width: 100%;
            background-color: #111111;
            border: 1px solid #1a1a1a;
            border-radius: 1rem;
            padding: 1.5rem;
            display: flex;
            flex-direction: column;
            gap: 1rem;
          }

          /* Progress bar - scrubbable */
          .progress-container {
            width: 100%;
            position: relative;
            height: 20px;
            display: flex;
            align-items: center;
          }

          .progress-scrubber {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            cursor: pointer;
            z-index: 2;
            margin: 0;
            padding: 0;
            appearance: none;
            -webkit-appearance: none;
            background: transparent;
          }

          .progress-scrubber::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 12px;
            height: 12px;
            background: #ef4444;
            border-radius: 50%;
            cursor: grab;
            transition: transform 0.15s ease;
            box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.1);
            /* Ensure vertical centering on mobile browsers */
            margin-top: -4px;
          }

          .progress-scrubber::-webkit-slider-thumb:hover {
            transform: scale(1.3);
            box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2);
          }

          .progress-scrubber::-webkit-slider-thumb:active {
            cursor: grabbing;
            transform: scale(1.15);
            background: #dc2626;
          }

          .progress-scrubber::-moz-range-thumb {
            width: 12px;
            height: 12px;
            background: #ef4444;
            border: none;
            border-radius: 50%;
            cursor: grab;
            transition: transform 0.15s ease;
            box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.1);
            /* Ensure vertical centering on mobile browsers */
            transform: translateY(-4px);
          }

          .progress-scrubber::-moz-range-thumb:hover {
            transform: translateY(-4px) scale(1.3);
            box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.2);
          }

          .progress-scrubber::-moz-range-thumb:active {
            cursor: grabbing;
            transform: translateY(-4px) scale(1.15);
            background: #dc2626;
          }

          .progress-scrubber::-webkit-slider-runnable-track {
            width: 100%;
            height: 100%;
            background: transparent;
            border-radius: 0;
          }

          .progress-scrubber::-moz-range-track {
            width: 100%;
            height: 100%;
            background: transparent;
            border-radius: 0;
          }

          .progress-scrubber:disabled {
            cursor: not-allowed;
          }

          .progress-scrubber:disabled::-webkit-slider-thumb {
            opacity: 0.3;
            cursor: not-allowed;
          }

          .progress-scrubber:disabled::-moz-range-thumb {
            opacity: 0.3;
            cursor: not-allowed;
          }

          .progress-bar-visual {
            position: absolute;
            top: 50%;
            left: 0;
            width: 100%;
            height: 6px;
            transform: translateY(-50%);
            pointer-events: none;
            z-index: 1;
            overflow: hidden;
          }

          .progress-bar-bg {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: #1a1a1a;
            border-radius: 3px;
          }

          .progress-bar-fill {
            position: absolute;
            top: 0;
            left: 0;
            height: 100%;
            background-color: #ef4444;
            border-radius: 3px;
          }

          .progress-container:hover .progress-bar-fill {
            background-color: #f87171;
          }

          .progress-scrubber:focus {
            outline: none;
          }

          .progress-scrubber:focus ~ .progress-bar-visual .progress-bar-fill {
            background-color: #f87171;
          }

          /* Word counter */
          .word-counter {
            font-size: 0.875rem;
            color: #6b7280;
            text-align: center;
          }

          /* Controls row */
          .controls-row {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 1rem;
          }

          /* Control buttons */
          .control-btn {
            background-color: #1a1a1a;
            border: 1px solid #2a2a2a;
            color: #f5f5f5;
            border-radius: 0.5rem;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .control-btn:hover:not(:disabled) {
            background-color: #2a2a2a;
            border-color: #3a3a3a;
          }

          .control-btn:active:not(:disabled) {
            transform: scale(0.95);
          }

          .control-btn:disabled {
            opacity: 0.3;
            cursor: not-allowed;
          }

          .control-btn-small {
            width: 3rem;
            height: 3rem;
          }

          .control-btn-main {
            width: 5rem;
            height: 5rem;
            background-color: #ef4444;
            border-color: #ef4444;
            color: #0a0a0a;
          }

          .control-btn-main:hover:not(:disabled) {
            background-color: #dc2626;
            border-color: #dc2626;
          }

          .control-btn-main.playing {
            background-color: #dc2626;
            border-color: #dc2626;
          }

          /* WPM container */
          .wpm-container {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }

          .wpm-label {
            font-size: 0.875rem;
            color: #6b7280;
            text-align: center;
          }

          .wpm-slider {
            -webkit-appearance: none;
            appearance: none;
            width: 100%;
            height: 8px;
            background-color: #1a1a1a;
            border-radius: 4px;
            outline: none;
            cursor: pointer;
          }

          .wpm-slider::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 20px;
            height: 20px;
            background-color: #ef4444;
            border-radius: 50%;
            cursor: pointer;
            transition: background-color 0.2s, transform 0.2s;
            /* Ensure vertical centering on mobile browsers */
            margin-top: -6px;
          }

          .wpm-slider::-webkit-slider-thumb:hover {
            background-color: #dc2626;
            transform: scale(1.1);
          }

          .wpm-slider::-moz-range-thumb {
            width: 20px;
            height: 20px;
            background-color: #ef4444;
            border: none;
            border-radius: 50%;
            cursor: pointer;
            transition: background-color 0.2s, transform 0.2s;
            /* Ensure vertical centering on mobile browsers */
            transform: translateY(-6px);
          }

          .wpm-slider::-moz-range-thumb:hover {
            background-color: #dc2626;
            transform: translateY(-6px) scale(1.1);
          }

          .wpm-slider:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          .wpm-range-labels {
            display: flex;
            justify-content: space-between;
            font-size: 0.75rem;
            color: #4b5563;
          }

          /* Keyboard hint */
          .keyboard-hint {
            display: flex;
            flex-wrap: wrap;
            gap: 1rem;
            justify-content: center;
            font-size: 0.75rem;
            color: #4b5563;
          }

          .keyboard-hint span {
            display: flex;
            align-items: center;
            gap: 0.25rem;
          }

          /* Settings toggle */
          .settings-toggle {
            display: flex;
            justify-content: center;
            align-items: center;
            flex-wrap: wrap;
            gap: 1.5rem;
            padding: 0.5rem 0;
          }

          .checkbox-label {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            cursor: pointer;
            user-select: none;
          }

          .checkbox-input {
            appearance: none;
            -webkit-appearance: none;
            width: 1.25rem;
            height: 1.25rem;
            border: 2px solid #2a2a2a;
            border-radius: 4px;
            background-color: #1a1a1a;
            cursor: pointer;
            position: relative;
            transition: border-color 0.2s, background-color 0.2s;
          }

          .checkbox-input:hover {
            border-color: #3a3a3a;
          }

          .checkbox-input:checked {
            background-color: #ef4444;
            border-color: #ef4444;
          }

          .checkbox-input:checked::after {
            content: "";
            position: absolute;
            left: 0.25rem;
            top: 0.1rem;
            width: 0.25rem;
            height: 0.6rem;
            background-color: #0a0a0a;
            transform: rotate(45deg);
            box-shadow:
              0.15rem 0 0 0 #0a0a0a,
              0.15rem -0.15rem 0 0 #0a0a0a;
          }

          .checkbox-input:focus {
            outline: none;
            border-color: #ef4444;
            box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
          }

          .checkbox-text {
            font-size: 0.875rem;
            color: #6b7280;
          }

          .checkbox-label:hover .checkbox-text {
            color: #9ca3af;
          }

          /* Mobile responsiveness */
          @media (max-width: 640px) {
            .app-container {
              padding: 0.5rem;
            }

            .reader-container {
              gap: 1rem;
            }

            .navigator-row {
              flex-direction: column;
            }

            .navigator-field {
              min-width: 100%;
            }

            .navigator-field-small {
              min-width: 100%;
            }

            .word-display-container {
              min-height: 150px;
              padding: 1.5rem 0.5rem;
            }

            .word-grid {
              font-size: 2rem;
            }

            .controls {
              padding: 1rem;
            }

            .control-btn-main {
              width: 4rem;
              height: 4rem;
            }

            .keyboard-hint {
              flex-direction: column;
              align-items: center;
              gap: 0.5rem;
            }

            .settings-toggle {
              padding: 0.25rem 0;
            }

            .checkbox-text {
              font-size: 0.8rem;
            }

            /* Footer styles for mobile */
            .app-footer {
              margin-top: 1rem;
              padding: 1.5rem 1rem;
            }

            .footer-disclaimer {
              font-size: 0.7rem;
              padding: 0 0.5rem;
            }
          }

          /* Footer */
          .app-footer {
            width: 100%;
            display: flex;
            justify-content: center;
            padding: 2rem 1rem;
            margin-top: 2rem;
          }

          .footer-content {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1rem;
            text-align: center;
          }

          .footer-link {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            color: #6b7280;
            text-decoration: none;
            font-size: 0.875rem;
            transition: color 0.2s;
          }

          .footer-link:hover {
            color: #ef4444;
          }

          .footer-link svg {
            flex-shrink: 0;
          }

          .footer-disclaimer {
            font-size: 0.75rem;
            color: #4b5563;
            max-width: 500px;
            line-height: 1.4;
          }

          /* Fullscreen mode */
          .reader-container.fullscreen-mode {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            width: 100vw;
            height: 100vh;
            max-width: none;
            margin: 0;
            padding: 0;
            z-index: 9999;
            background-color: #0a0a0a;
          }

          .reader-container.fullscreen-mode .word-display-wrapper {
            flex: 1;
            display: flex;
            flex-direction: column;
          }

          .reader-container.fullscreen-mode .word-display-container {
            flex: 1;
            border: none;
            border-radius: 0;
            min-height: 100vh;
          }

          .reader-container.fullscreen-mode .word-display-inner {
            max-width: 100%;
          }

          .reader-container.fullscreen-mode .word-grid {
            font-size: clamp(3rem, 12vw, 8rem) !important;
          }
        `}</style>
      </head>
      <body>
        <Component />
      </body>
    </html>
  );
});
