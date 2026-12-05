# Little Ta-Da

Nicole’s private mobile celebration studio, reimagined from Merry Christmas.

Live app: https://little-ta-da.nikki0radz.chatgpt.site/

The studio opens only for Nicole’s ChatGPT account. Birthday, Christmas and New Year designs are created on first sign-in. Recipient links at `/g/<random-token>` open only a published snapshot, without sign-in or editing controls. Drafts, link history and uploads persist in R2; drafts are never embedded in the public repository. Revoke links from the Share dialog.

## Editing

Tap **Make it yours**, then select text, a sticker, or a layer. Drag items to move them; use their handles to resize and rotate. Pinch to zoom the canvas without changing the saved design. Edit fonts, sizes and colours, add transparent animated stickers, duplicate, flip, reorder, and lock items. Every colour picker uses the custom hue wheel. The contextual dock also changes the background, glowing box shape and colours, gift reveal, and music. Phone uploads accept GIF/WebP/PNG/JPG stickers, plus audio or MP4 songs under 15 MB.

Drafts autosave and have a manual Save button. Share creates a new immutable snapshot; later draft edits do not modify previously sent versions. Music starts on the gift tap, or with the Music button for a New Year celebration, respecting mobile autoplay requirements. No songs ship by default.

## Source and hosting

This project uses Vinext on Sites. `public/studio.js`, `public/studio.css` and `public/canvas.html` contain the canvas, editor and animation runtime. Protected pages and R2 routes are in `app/` and `lib/studio.ts`. `.openai/hosting.json` declares the site identity and R2 `BUCKET` binding. No secrets are required. The owner is authorized server-side from Sites’ trusted authenticated identity.

The original `nikki0radz/Merry_Christmas` GitHub repository is retained as the user-facing source mirror, including its archived original Christmas project under `legacy-christmas/`. Its root `index.html` redirects GitHub Pages visitors to the live application. Renaming the GitHub repository does not change the live app URL. Publishing source changes uses the Sites build and deployment workflow; GitHub Pages alone cannot provide private server-side records.

## Checks

- `node --check public/studio.js`
- `node --test tests/*.test.mjs`
- `node node_modules/typescript/bin/tsc --noEmit`
- `npm run build`

Tests cover owner-only drafts, cross-origin write rejection, immutable individual shares, private metadata removal, revocation, input validation and unsupported media rejection. Browser QA covers all three flows, text and colour editing, transparent sticker selection, moving and locking. Real Android multi-touch and audio playback with Nicole’s chosen songs require testing on her phone.

The dancers from Jonathan’s celebration are reused with their existing transparency. Sticker provenance is in `public/stickers/credits.json`. Animated WebP is supported alongside GIF; poker chips and cards are browser animations with transparent backgrounds.

## Canvas editor

Editing opens an edge-to-edge workspace with a small Save / Exit strip, a fixed 400 × 680 design canvas and a contextual dock. The app requests native full-screen mode on entry where the browser permits it; the expand icon can also toggle it. Page scrolling is disabled in the editor. Two-finger gestures zoom and pan the canvas; item handles resize or rotate objects. Zoom never changes saved coordinates. The hand tool pans with one finger. Tap 100% to fit again.

Multi-select supports align-to-page or align-to-selection, and equal horizontal or vertical gaps. Snap-to-grid is a movement preference: enabling it never moves stationary objects. Original designs migrate on opening, keeping their text and sticker positions; the former fixed glow box, decoration and effect controls become editable objects.

The Insert menu adds text, transparent GIFs and stickers, sixteen shapes, eight photo frames, or ten kinds of effect button. The gallery includes 39 additional transparent animated GIPHY stickers saved locally for reliable playback, plus the original dancers and illustrated animated stickers. Creator links and provenance are in `public/stickers/gallery.json` and `credits.json`. The font picker provides 30 visual font previews and eighteen editable lettering styles, including silver, gold and pink foil balloons, pop art, comic halftone, holographic, cut paper and candy treatments.

A single scrolling row offers eighteen combined button designs, including glass, glossy, neon, metal, soft, iridescent bubble, disco mirror, pearl, arcade, marquee, wax seal, jelly heart, pop-art star, ticket and cloud finishes. Each preset combines its finish and shape; five icon treatments and custom colours remain available. Each effect stores its own origin, palette, density, size and speed. Effects include confetti, fireworks, sparkles, balloons, iridescent bubbles, glitter, curled ribbon streamers, snow, money and music. Balloon timing and drift follow Jonathan’s care-portal animation. Discrete origins support individual corners, both top or bottom corners, all four corners and the button position. Background overlays include disco lights, glow, sparkles, snow, bubbles, glitter and a slow pulse. Reduced-motion preferences reduce animated effects.

`public/design-core.js` owns the design model, migration and geometry; `design-render.js` is shared by editor and recipients; `mobile-editor.js` implements the workspace; and `celebration-effects.js` implements the common effect engine.

The bottom row labels Select, Snap, Pan, Layers and More. The actual present-opening and celebration canvases sit side by side on laptop screens. On phones, one page is centred with neighbouring edges visible; swipe left or right across unused canvas space to change pages. Page navigation buttons, horizontal trackpad scrolling and Page Up / Page Down also switch pages. The old thumbnail strip is removed. Swipe unused canvas space at fit zoom to move between pages; swiping never interrupts an object drag or a pinch. Each page has independent layers, background, photo and overlay settings. The present’s Shown / Skipped switch controls whether it plays; New Year still skips it by default. Select an opening-page item and tap Open to make it unwrap the present on tap. If all opening targets are removed, playback provides an Open your present fallback. Save, autosave, undo and redo retain the complete two-page design, and new shared snapshots include the custom opening page. Existing shared links keep their stored designs.

GIF tiles explicitly constrain the image to the preview area and centre it in both axes, preserving its aspect ratio in the filmstrip, full gallery, editor and recipient view. The horizontal canvas layout uses the page list rather than assuming two positions, so future screens can use the same overview and navigation.

## Effect output

Select an effect button, then Output. Length chooses one natural burst (0) or continuous emission from 0.1 to 5 seconds, independent of particle Speed; existing particles finish moving after emission stops. Top and bottom origins span the whole edge. Middle is a radial explosion; corners launch with varied speeds and staggered timing rather than a straight particle front. Streamers are wide shaded curling ribbons falling from the top edge, with varied lengths, twist and drift.

Colours shows an All corners control and separate selectors for each active corner. A corner inherits the base palette until it is customised; changing All corners applies a new palette everywhere. Money adds multi-select coins, notes, dollar, pound and euro symbols, with individual hue-wheel colours for each type, including per-corner overrides. Effect output settings are validated, autosaved and included in new immutable shares. Timed emissions are animation-frame driven, bounded and cancelled when leaving the scene; reduced motion limits output. `public/particle-emitter.js` is the shared, testable emission model.
