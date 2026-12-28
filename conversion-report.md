# Toastfolio Conversion Report

- **Target Page**: `table` (`Toastfolio · 一张藏着作品的早餐桌`)
- **OJO Native Port**: Replaced the `public/experience/desk.js` + `desk.css` script injection harness with native React TypeScript JSX (`src/pages/table/source/**`) compiled directly into `prototype/dist/table.html`.
- **Standard Scaffold Dependencies Only**:
  - Replaced `motion/react` imports with scaffold-standard `framer-motion@12.29.0`.
  - Replaced `gsap` in `useBreakfastToaster.ts` with `lib/tween.ts` (`createTimeline` + `tweenSet` on `requestAnimationFrame` with exact `power3.out` (`1 - (1 - t)^4`), `power2.inOut` cubic, and `back.out(1.15)` easing curves).
  - Replaced `jsbarcode` in `ReceiptBarcode.tsx` with the exact precomputed Code128B `<svg>` bar geometry (58 bars / 59 rects) for `"Have a nice day!"`.
- **Fonts, Links & Navigation Hygiene**:
  - Removed external `@font-face` rules from `receipt-demo/style.css` and loaded Google Fonts (`DotGothic16`, `Silkscreen`, `Noto Sans SC`, `Noto Serif SC`) via `prototype/src/fonts.css`.
  - Scoped pixel typography (`DotGothic16` / `Silkscreen`) strictly to large (`>= 16px`) Latin receipt headers (`PORTFOLIO`, `Shirley`, `THANK YOU!`) while rendering section labels (`Noto Sans SC` 700) and all CJK/body copy (`Noto Sans SC` 500–600, antialiased) crisply without pixel distortion.
  - Restored all 4 original snapshot states (`table-table`, `table-bagels`, `table-receipt`, `table-butter`) in `src/pages/table/states/table.snapshots.json` and `src/snapshots/table.snapshots.json`.
  - Removed `history.replaceState` from `SpiralGallery.tsx` (React state only).
  - Replaced empty-URL `<a>` overlays in `ButterCanvasSurface.tsx` with `<button type="button" disabled={!complete}>` while keeping only configured `https://` anchors as external `target="_blank"` links (`ProjectVideo.tsx` uses external `https://aerobooth.pages.dev`).
  - Preserved showcase mode (`EDITORS_ENABLED = false`) and added OOPIF `<= 0` cold-start viewport guards across `BreakfastScene.tsx`, `sceneViewport.ts`, `useToastExpansion.ts`, `ReceiptDemo.tsx`, and `SpiralGallery.tsx`.
- **Verification**: `verify.mjs --env prod --device desktop --skip-install` passed 9/9 steps (`auditErrors: 0`, `sourceZipMiB: 0.36`). All `toastfolio.pages.dev` WebP/JPG/MP4 external assets were verified HTTP 200 with zero AVIF responses, and Playwright (`1440×1024`) verified receipt readability, desk interactions, bagel/spiral gallery, butter card, notebook, and coding cat-toast drawers.
