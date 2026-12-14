# VoiceCraft

Free text-to-speech in 14+ languages, including Hindi, Urdu, Tamil and Bengali, with image and voice translation. It runs in the browser, with nothing to download.

**[Live demo](https://voicecraft17creations.lovable.app)**

## Features

- **Text to speech:** turn written text into natural, human-like speech in 14+ languages, including Hindi, Urdu, Tamil and Bengali
- **Image translation:** translate the text in a photo taken with your camera
- **Voice translation:** speak, and get your words translated
- **Browser-based:** free to try, with no installation required

## How to Use

1. Open the [live demo](https://voicecraft17creations.lovable.app).
2. Choose a language and enter your text, or use your camera or microphone for image and voice translation.
3. Play the generated speech or read the translation.

## Tech Stack

- React with Vite (built with [Lovable](https://lovable.dev))
- TypeScript
- Tailwind CSS
- Hosted on Lovable, with an optional deployment on Render

## Run Locally

Requires [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/hrmdsadiq-rgb/REPO-NAME.git
cd REPO-NAME
npm install
npm run dev
```

Then open the local address shown in the terminal, usually http://localhost:5173.

## Build for Production

```bash
npm run build
```

The production files are created in the `dist` folder.

## Deployment

The app is deployed with Lovable's built-in hosting. It can also be deployed as a static site on Render:

- **Build command:** `npm install && npm run build`
- **Publish directory:** `dist`
- **Rewrite rule:** `/*` to `/index.html` (needed for client-side routing)

## Author

**Mohammed Sadiq**
GitHub: [@hrmdsadiq-rgb](https://github.com/hrmdsadiq-rgb)
