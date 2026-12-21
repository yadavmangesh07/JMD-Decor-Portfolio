# JMD Décor — Interactive 3D Signage Portfolio

Portfolio website for **JMD Décor** (Goregaon (W), Mumbai) — turnkey architectural signage, ACP cladding, custom metal fabrication, LED & neon signs, and large-format printing.

> **Branch note:** The latest interactive 3D, motion, and performance upgrades live on **`feat/3d-awwwards-experience`**.

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite 6 (`base: '/home/'`)
- **Styling:** Tailwind CSS v4 + CSS custom properties (light & dark theme)
- **3D / WebGL:** Three.js (lazy-loaded hero signage studio)
- **Motion & Scroll:** Framer Motion + Lenis smooth scrolling
- **Icons:** Lucide React
- **Fonts:** Big Shoulders Display, Manrope, IBM Plex Mono (non-blocking preload)

## Key Features

- **Interactive Hero & Lazy 3D Signage Studio** (`src/components/Hero.tsx`, `src/components/LaserPlate.tsx`, `src/components/three/HeroSignageStage.tsx`, `src/components/three/jmdGeometry.ts`)
  - Renders the lightweight `LaserPlate` SVG immediately on frame 0 for instant FCP/LCP.
  - Auto-upgrades during browser idle on capable desktop devices (`>= 1024px`, fine pointer, `>= 4` cores, no `saveData`) to a real-time WebGL 3D extruded **JMD Décor** sign assembly featuring brushed ACP backing, stainless standoffs, MS subframe truss, internal LED diodes, rear halo glow, live perimeter laser sparks, drag-to-orbit inspection, **Explode CAD / Assemble**, **Replay Laser**, and **After Dark / Studio** lighting controls.
  - On mobile/low-power devices, stays lightweight by default with an on-demand **`Launch 3D`** button.
- **Kinetic Velocity Marquee & Drafting Frame** (`src/components/Marquee.tsx`, `src/components/DraftingFrame.tsx`, `src/components/CustomCursor.tsx`)
  - Scroll-velocity kinetic skew on marquee tracks, live perimeter progress frame with section telemetry, and a desktop-only precision reticle cursor that sleeps when idle.
- **About & Tilt Capabilities** (`src/components/About.tsx`, `src/components/TiltCard.tsx`)
  - Animated `25+` years counter, parallax workshop photography, and GPU-accelerated 3D perspective capability cards.
- **Brands We’ve Built For** (`src/components/Clients.tsx`, `src/components/BrandMarks.tsx`)
  - Open-canvas showcase of 16 featured brands (no boxed plaques) displaying official Wikimedia SVG/PNG logos for supported brands with theme-aware dark-mode contrast and transparent inline vector wordmarks as fallbacks (including a crisp transparent `LUSH` wordmark). Clicking any brand opens its completed signage photo in the Lightbox.
- **Services Interactive Preview Deck** (`src/components/Services.tsx`)
  - Turnkey workflow (`01 Design`, `02 Manufacturing`, `03 Installation`, `04 Maintenance`) with scroll-filled clip-path headings and a sticky visual preview card that cross-fades field photography and stats on hover/click.
- **Continuous 8-Stage Process Journey** (`src/components/ProcessJourney.tsx`, `src/components/ProcessStageScenes.tsx`)
  - Unbroken horizontal camera rail (`800%` track with all 8 stages permanently mounted — zero blink/unmount) paired with a calm scroll runway (`lg:min-h-[92vh]`, `78%` dwell per stage), parallax blueprint grid, continuous pipeline conduit, and rolling odometer console header.
  - Clear, dedicated animated demonstrations for every stage: `01 Order & Brief`, `02 Site Survey & CAD`, `03 Material & LED Spec` (4-layer 3D isometric exploded stack), `04 CNC & Fabrication`, `05 Bench QA & Light Test`, `06 Packing & Delivery` (crate + scroll-driven **JMD delivery van** with spinning wheels), `07 Site Installation` (rigging hoist + storefront switch-on), and `08 After-Sales Support`.
  - Renders inline scroll-linked previews inside each step card on mobile/tablet (`< lg`).
- **Editorial Showcase & Lightbox** (`src/components/Showcase.tsx`, `src/components/FeaturedDeck.tsx`, `src/components/Lightbox.tsx`)
  - Modern split spotlight deck (`FeaturedDeck`) with curtain-wipe transitions, swipe/arrow/keyboard navigation, pause-on-hover auto-advance bar, numbered index rail (desktop), and horizontal thumbnail filmstrip (mobile).
  - Sticky auto-switching chapter filter bar (`After dark`, `Facades & large format`, `Retail & malls`) and balanced masonry archive of 30 installations wrapped in 3D `TiltCard` containers, opening into a swipeable/zoomable full-screen Lightbox.
- **Two-Tab Contact Hub & Live IST Status** (`src/components/Contact.tsx`, `src/components/QuoteDrawer.tsx`)
  - Calm editorial closing marquee matching the site palette, followed by a live workshop status card calculated in `Asia/Kolkata` (`Mon – Sat · 9:30 AM – 8:30 PM IST` shows **`Workshop Open`** in green; outside hours/Sunday shows **`Workshop Closed`** in amber with next opening time; **`Accepting Briefs`** is always green).
  - Tabbed directory defaulting to **`01 · Studio Directory`** (phones, emails with copy buttons, Goregaon (W) address, Google Maps link, socials) and **`02 · Quick Brief`** (inline inquiry form opening pre-filled WhatsApp or email drafts).

## Performance & Accessibility

- **Non-blocking fonts & code splitting:** Google Fonts load via `rel="preload"` + `onload` swap (`index.html`). Below-the-fold sections (`About`, `Clients`, `Services`, `ProcessJourney`, `Showcase`, `Contact`, `Footer`), overlays (`Lightbox`, `QuoteDrawer`), and `three` are lazy-loaded into separate chunks (`vite.config.ts`). `useActiveSection` uses a `MutationObserver` so nav scroll-spy tracks lazy-mounted sections automatically.
- **Asset resolution:** All local images and icons resolve through `assetUrl()` (`src/utils/asset.ts`) and `%BASE_URL%` (`index.html`) so assets work identically in Vite dev, preview, and Vercel deployments with `base: '/home/'`.
- **Smooth rendering:** Zero full-screen SVG noise filters, off-screen WebGL pausing, DPR capped at `1.5`, idle-sleeping custom cursor, and `prefers-reduced-motion` support.
- **WCAG AA contrast & ARIA:** High-contrast `--fg-3`, `--accent`, and `--accent-solid` tokens for both light and dark themes, semantic carousel/tablist ARIA attributes, keyboard navigation, and focus trapping in overlays.

## Project Structure

```text
src/
├── App.tsx                       # Root layout, lazy sections, Lenis & overlays
├── index.css                     # Theme tokens, WCAG contrast, layout utilities
├── main.tsx                      # Entry point
├── vite-env.d.ts                 # Vite client type declarations
├── components/
│   ├── About.tsx                 # Workshop story, animated counter & TiltCards
│   ├── BrandMarks.tsx            # Transparent inline SVG brand wordmark fallbacks
│   ├── Clients.tsx               # Open-canvas 16-brand logo showcase
│   ├── Contact.tsx               # Live IST status, Studio Directory & Quick Brief
│   ├── CustomCursor.tsx          # Desktop reticle cursor (sleeps when idle)
│   ├── DraftingFrame.tsx         # Viewport progress frame & section telemetry
│   ├── FeaturedDeck.tsx          # Split editorial spotlight carousel
│   ├── Footer.tsx                # Footer & back-to-top
│   ├── Hero.tsx                  # Instant LCP hero + lazy 3D studio upgrade
│   ├── JmdLogo.tsx               # Brand SVG logo mark
│   ├── LaserPlate.tsx            # Lightweight animated laser-cut hero plate
│   ├── Lightbox.tsx              # Full-screen swipeable/zoomable photo viewer
│   ├── Marquee.tsx               # Scroll-velocity kinetic marquee
│   ├── Navbar.tsx                # Floating nav pill, quote trigger, theme toggle
│   ├── ProcessJourney.tsx        # Unbroken 8-stage horizontal rail console
│   ├── ProcessSchematics.tsx     # Retained schematic helpers
│   ├── ProcessStageScenes.tsx    # 8 clear stage demos (incl. delivery van)
│   ├── QuoteDrawer.tsx           # Slide-over project quote builder
│   ├── Services.tsx              # Interactive workflow rows & preview deck
│   ├── Showcase.tsx              # FeaturedDeck + chaptered masonry archive
│   ├── TiltCard.tsx              # 3D perspective hover tilt + specular glare
│   ├── Toast.tsx                 # Copy/action toast notifications
│   └── three/
│       ├── HeroSignageStage.tsx  # Interactive WebGL 3D JMD sign studio
│       └── jmdGeometry.ts        # Extruded JMD channel letter geometry & PBR mats
├── data/
│   ├── process.ts                # 8 process stage definitions
│   └── site.ts                   # Studio info, services & 30 showcase items
├── hooks/
│   ├── useActiveSection.ts       # IntersectionObserver + MutationObserver spy
│   ├── useLenis.ts               # Lenis smooth scroll wrapper
│   ├── useTheme.ts               # Persisted light/dark theme hook
│   └── useToast.ts               # Toast state hook
└── utils/
    └── asset.ts                  # BASE_URL-safe public asset helper
```

## Scripts

```bash
npm install
npm run dev              # Local dev server (http://localhost:5173/home/)
npm run dev -- --host    # Expose dev server on your Wi-Fi for phone testing
npm run typecheck        # TypeScript check
npm run build            # Production build to dist/
npm run preview          # Preview production build locally
```

> **Phone testing:** After running `npm run dev -- --host`, open the printed `Network:` URL on your phone (same Wi-Fi) and keep the **`/home/`** path at the end.
>
> **Lighthouse testing:** Always run Lighthouse against `npm run build && npm run preview` (or a Vercel preview deployment), not `npm run dev`.

## Customization

- **Contacts, emails, socials, showcase items:** Edit `src/data/site.ts` (add full URLs in `SITE.social` to enable clickable social links).
- **Process stages:** Edit `src/data/process.ts` and matching visuals in `src/components/ProcessStageScenes.tsx`.
- **Brand logos:** Update Wikimedia URLs in `src/components/Clients.tsx` or add local SVG/PNG files under `public/img/brands/` (resolved via `assetUrl()`).
- **Deployment:** Configured for Vercel in `vercel.json` (rewrites `/home` and `/home/(.*)` alongside `vite.config.ts` `base: '/home/'`).
