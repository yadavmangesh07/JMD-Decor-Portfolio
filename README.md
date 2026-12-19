# JMD Décor — v2 (with Scroll-Driven Process Journey)

This standalone version (`jmd-decor-react-v2`) builds on the saved `jmd-decor-react` baseline (kept untouched) by adding an interactive, scroll-driven **Order → Installation** engineering visualizer (`#process`).

## New in v2
- **Process Journey (`src/components/ProcessJourney.tsx` & `src/components/ProcessSchematics.tsx`):**
  - 8-stage scroll timeline (`01 Order & Brief`, `02 Site Survey & CAD`, `03 Material & LED Spec`, `04 CNC & Fabrication`, `05 Bench QA & Light Test`, `06 Packing & Delivery`, `07 Site Installation`, `08 After-Sales Support`) with a glowing scroll-linked vertical progress track.
  - Sticky desktop **Blueprint Drafting Console** displaying custom scroll-driven vector animations (self-drawing order sheet + stamp, sweeping laser elevation scan, exploded 4-layer isometric sign stack, sliding CNC gantry cutting letters, glowing power-on luminance QA meter, crated delivery truck route, rigging hoist installation onto a lit storefront, and post-install care/support diagnostic ring).
  - Inline scroll-animated mini schematics inside each card on mobile/tablet (`< lg`).
  - Added `Process` to navigation and section telemetry.

## Scripts
```bash
npm run dev
npm run typecheck
npm run build
npm run preview
```
