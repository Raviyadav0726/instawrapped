# InstaWrapped

A browser-based Instagram data-export analyzer that turns supported activity in an Instagram JSON ZIP export into a year-in-review dashboard and shareable story cards.

## Features

- Local ZIP analysis in the browser; no Instagram password or account login.
- Activity metrics, monthly and hourly patterns, and supported conversation statistics.
- Friendship timeline and activity-streak insights when the export contains enough timestamp data.
- Story viewer with keyboard navigation, swipe navigation, pause/resume, and progress indicators.
- Share Studio with selective story export, live preview, five visual themes, and private-name controls.
- High-resolution PNG export and ZIP batch export.
- Responsive desktop and mobile layouts.

## Run locally

Requirements: Node.js compatible with the Vite version in `package.json`.

```bash
npm install
npm run dev
```

## Validate a production build

```bash
npm run lint
npm run build
npm run preview
```

## Privacy

The selected Instagram ZIP is processed in the browser by the current application code. The app does not require an Instagram password. Story images and ZIP archives are generated client-side when the user requests an export. The current stylesheet requests DM Sans from Google Fonts, so Google may receive ordinary font-request metadata (such as IP address and browser details). Read [`public/privacy.html`](public/privacy.html) for the user-facing privacy summary.

Before production launch, review the privacy page against the actual hosting, analytics, logging, and error-monitoring configuration. Do not claim that third-party hosting receives no technical request data.

## Deployment notes

- Deploy the Vite `dist/` output using a static hosting provider.
- Configure SPA fallback to `/index.html` for the main app route.
- Keep `public/privacy.html`, `public/site.webmanifest`, and the favicon in the deployed output.
- Update the Open Graph image path in `index.html` if you add a real `public/og-cover.png` asset.
- Test with multiple Instagram export variants and large archives before public launch.

## Data accuracy

Insights are limited to records actually present in the selected export. Do not infer message meaning, sentiment, or reply behavior from timestamps and counts alone.
