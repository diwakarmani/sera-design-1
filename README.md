# Podcaster Dashboard

A React + TypeScript + Vite dashboard for podcasters (episodes, inbox, subscribers, reports, settings and more).

## Requirements

- Node.js 18 or newer
- npm (comes with Node)

## Setup

```bash
git clone https://github.com/diwakarmani/sera-design-1.git
cd sera-design-1
npm install
```

## Run locally

```bash
npm run dev
```

The app opens at http://localhost:5173.

## Build for production

```bash
npm run build     # type-check and build into dist/
npm run preview   # serve the production build locally
```

## Project structure

- `src/App.tsx` – layout, sidebar and routing
- `src/pages.tsx` – dashboard pages
- `src/forms.tsx` – forms
- `src/ui.tsx` – shared UI components
- `src/store.tsx` – app state
- `src/styles.css` – styles
