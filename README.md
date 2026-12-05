# Little Ta-Da

Nicole’s private mobile celebration studio, reimagined from Merry Christmas.

Live app: https://little-ta-da.nikki0radz.chatgpt.site/

The studio opens only for Nicole’s ChatGPT account. Birthday, Christmas and New Year designs are created on first sign-in. Recipient links at `/g/<random-token>` open only a published snapshot, without sign-in or editing controls. Drafts, link history and uploads persist in R2; drafts are never embedded in the public repository. Revoke links from the Share dialog.

## Editing

Tap **Make it yours**, then select text, a sticker, or a layer. Drag to move; pinch to scale and rotate; handles and sliders also work. Edit fonts, sizes and colours, add transparent animated stickers, duplicate, flip, reorder, and lock items. Every colour picker uses the custom hue wheel. The inspector also changes the background, glowing box shape and colours, gift reveal, and music. Phone uploads accept GIF/WebP/PNG/JPG stickers, plus audio or MP4 songs under 15 MB.

Drafts autosave and have a manual Save button. Share creates a new immutable snapshot; later draft edits do not modify previously sent versions. Music starts on the gift tap, or with the Music button for a New Year celebration, respecting mobile autoplay requirements. No songs ship by default.

## Source and hosting

This project uses Vinext on Sites. `public/studio.js`, `public/studio.css` and `public/canvas.html` contain the canvas, editor and animation runtime. Protected pages and R2 routes are in `app/` and `lib/studio.ts`. `.openai/hosting.json` declares the site identity and R2 `BUCKET` binding. No secrets are required. The owner is authorized server-side from Sites’ trusted authenticated identity.

The original `nikki0radz/Merry_Christmas` GitHub repository is retained as the user-facing source mirror, including its archived original Christmas project under `legacy-christmas/`. Its root `index.html` redirects GitHub Pages visitors to the live application. Renaming the GitHub repository does not change the live app URL. Publishing source changes uses the Sites build and deployment workflow; GitHub Pages alone cannot provide private server-side records.

## Checks

- `node --check public/studio.js`
- `node --test tests/studio.test.mjs`
- `node node_modules/typescript/bin/tsc --noEmit`
- `npm run build`

Tests cover owner-only drafts, cross-origin write rejection, immutable individual shares, private metadata removal, revocation, input validation and unsupported media rejection. Browser QA covers all three flows, text and colour editing, transparent sticker selection, moving and locking. Real Android multi-touch and audio playback with Nicole’s chosen songs require testing on her phone.

The dancers from Jonathan’s celebration are reused with their existing transparency. Sticker provenance is in `public/stickers/credits.json`. Animated WebP is supported alongside GIF; poker chips and cards are browser animations with transparent backgrounds.
