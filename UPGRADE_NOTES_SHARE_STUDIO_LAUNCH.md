# InstaWrapped Share Studio + Launch Polish

This package builds on the mobile and friendship upgrade and adds the following changes.

## Share Studio
- Select individual story cards or select all / clear selection.
- Shows the selected story count.
- Live 9:16 preview of the selected story.
- Five visual themes: Original, Midnight, Sunset, Mint, and Monochrome.
- Private-name control applies to both the preview and generated image exports.
- Download the preview as a high-resolution PNG.
- Export only selected stories into a ZIP archive.
- Existing download-current and download-all actions remain available in the story viewer.

## Reliability and launch polish
- Export helper validates missing story elements, sanitizes filenames, and reports friendlier image-rendering errors.
- Invalid ZIP selection clears the stale previous file instead of leaving an old file active.
- Malformed ZIP and browser-memory errors receive more understandable messages.
- Removing the selected ZIP also resets the selected year and metric.
- Added page metadata, a web app manifest, a privacy page, and a project README.
- Privacy page mentions the Google Fonts request so the local-file-processing claim is not confused with zero third-party network requests.

## Preserved existing features
- Existing analytics, year filtering, friendship timeline, mobile layout, story viewer navigation, swipe, pause/resume, and existing story exports remain in place.

## Validation in the package-preparation environment
- JavaScript syntax checks passed for the analyzer, ZIP inspector, and export helper.
- JSX parse checks passed for App, main, StoryCard, and StoryViewer.
- Full ESLint and Vite production build could not be run in this environment because dependency installation did not finish before the timeout. Run the commands below locally before deployment.

## Local validation

```powershell
npm.cmd run lint
npm.cmd run build
```

## Manual Share Studio test
1. Run `npm.cmd run dev` and load a valid Instagram JSON ZIP.
2. Open the story viewer and choose **Share Studio**.
3. Select one story, then select several, then use Select all and Clear.
4. Switch between all five themes and confirm the preview updates.
5. Enable Hide personal names and confirm private conversation names are replaced in the preview and exported files.
6. Download the preview PNG and export selected stories as a ZIP.
7. Open the downloaded PNGs and confirm the 9:16 layout, text fit, and chosen theme.
8. Confirm the original Download story and Download all controls still work.

## Important privacy note
The selected Instagram ZIP and generated story images are processed in the browser by the current app code. The interface currently requests DM Sans from Google Fonts; Google may receive ordinary font-request metadata such as IP address and browser details. Hosting providers also receive ordinary request metadata. Review the privacy page if hosting, analytics, or monitoring providers change.
