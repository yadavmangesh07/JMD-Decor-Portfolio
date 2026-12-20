/**
 * Clean unboxed inline SVG typographic fallbacks & brand marks
 * used when an official Wikimedia SVG isn't available or fails to load offline.
 */
export function BrandLogoMark({ name }: { name: string }) {
  switch (name) {
    case 'Nykaa Luxe':
      return (
        <svg viewBox="0 0 180 42" className="h-8 w-auto max-w-full" aria-hidden="true">
          <text x="90" y="23" textAnchor="middle" fill="#fc2779" fontFamily="Georgia, serif" fontWeight="700" fontSize="22" letterSpacing="4">
            NYKAA
          </text>
          <text x="90" y="37" textAnchor="middle" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="600" fontSize="9.5" letterSpacing="5">
            LUXE
          </text>
        </svg>
      );

    case 'Godrej Nature’s Basket':
      return (
        <svg viewBox="0 0 190 44" className="h-8 w-auto max-w-full" aria-hidden="true">
          <text x="95" y="22" textAnchor="middle" fill="#6b3fa0" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="21">
            Godrej
          </text>
          <text x="95" y="36" textAnchor="middle" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="700" fontSize="8.5" letterSpacing="2">
            NATURE’S BASKET
          </text>
        </svg>
      );

    case 'Mango':
      return (
        <svg viewBox="0 0 180 38" className="h-6 w-auto max-w-full" aria-hidden="true">
          <text x="90" y="27" textAnchor="middle" fill="currentColor" fontFamily="Manrope, Arial, sans-serif" fontWeight="700" fontSize="24" letterSpacing="7">
            MANGO
          </text>
        </svg>
      );

    case 'GAP':
      return (
        <svg viewBox="0 0 96 42" className="h-9 w-auto max-w-full" aria-hidden="true">
          <text x="48" y="30" textAnchor="middle" fill="currentColor" fontFamily="Georgia, 'Times New Roman', serif" fontWeight="400" fontSize="30" letterSpacing="2">
            GAP
          </text>
        </svg>
      );

    case 'NEXT':
      return (
        <svg viewBox="0 0 140 38" className="h-6 w-auto max-w-full" aria-hidden="true">
          <text x="70" y="29" textAnchor="middle" fill="currentColor" fontFamily="Manrope, Arial, sans-serif" fontWeight="800" fontSize="28" letterSpacing="3">
            next
          </text>
        </svg>
      );

    case 'Nautica':
      return (
        <svg viewBox="0 0 180 42" className="h-8 w-auto max-w-full" aria-hidden="true">
          <polygon points="90,2 80,19 90,17" fill="#0b3a66" />
          <polygon points="92,5 102,19 92,17" fill="#c81e28" />
          <text x="90" y="35" textAnchor="middle" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="700" fontSize="13.5" letterSpacing="4.5">
            NAUTICA
          </text>
        </svg>
      );

    case 'MR. D.I.Y.':
      return (
        <svg viewBox="0 0 156 42" className="h-8 w-auto max-w-full" aria-hidden="true">
          <text x="78" y="30" textAnchor="middle" fill="#e6b000" fontFamily="Big Shoulders Display, Impact, sans-serif" fontWeight="900" fontSize="30" letterSpacing="1.6">
            MR.D.I.Y.
          </text>
        </svg>
      );

    case 'LUSH':
      return (
        <svg viewBox="0 0 138 42" className="h-9 w-auto max-w-full" aria-hidden="true">
          <text
            x="69"
            y="32"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="'Helvetica Neue', Helvetica, Arial, sans-serif"
            fontWeight="900"
            fontSize="35"
            letterSpacing="2.4"
          >
            LUSH
          </text>
        </svg>
      );

    case 'Palmonas':
      return (
        <svg viewBox="0 0 190 42" className="h-7 w-auto max-w-full" aria-hidden="true">
          <polygon points="26,21 33,12 40,21 33,30" fill="none" stroke="#c89d54" strokeWidth="1.8" />
          <circle cx="33" cy="21" r="2" fill="#c89d54" />
          <text x="112" y="27" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontWeight="500" fontSize="18" letterSpacing="4.5">
            PALMONAS
          </text>
        </svg>
      );

    case 'Smartworks':
      return (
        <svg viewBox="0 0 185 40" className="h-7 w-auto max-w-full" aria-hidden="true">
          <path d="M18 27 C18 19, 32 19, 32 11" fill="none" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
          <text x="108" y="26" textAnchor="middle" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="700" fontSize="19" letterSpacing="0.4">
            smartworks
          </text>
        </svg>
      );

    case 'Wonderchef':
      return (
        <svg viewBox="0 0 192 40" className="h-7 w-auto max-w-full" aria-hidden="true">
          <path d="M14 23 C10 16, 17 8, 25 11 C29 6, 38 8, 38 15 C42 16, 42 23, 37 23 Z" fill="#c9242b" />
          <rect x="16" y="24" width="20" height="4" rx="1" fill="#c9242b" />
          <text x="118" y="26" textAnchor="middle" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="15.5" letterSpacing="2">
            WONDERCHEF
          </text>
        </svg>
      );

    case 'Ballantine’s':
      return (
        <svg viewBox="0 0 188 42" className="h-8 w-auto max-w-full" aria-hidden="true">
          <text x="94" y="28" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="22" letterSpacing="0.5">
            Ballantine’s
          </text>
        </svg>
      );

    case 'Hypercity':
      return (
        <svg viewBox="0 0 180 40" className="h-7 w-auto max-w-full" aria-hidden="true">
          <text x="90" y="27" textAnchor="middle" fill="#0066b3" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="22">
            Hyper<tspan fill="#f26522">CITY</tspan>
          </text>
        </svg>
      );

    case 'Big Bazaar':
      return (
        <svg viewBox="0 0 186 42" className="h-8 w-auto max-w-full" aria-hidden="true">
          <text x="93" y="28" textAnchor="middle" fill="#1b4d9a" fontFamily="Big Shoulders Display, Impact, sans-serif" fontWeight="900" fontSize="28" letterSpacing="2">
            BIG <tspan fill="#f37021">BAZAAR</tspan>
          </text>
        </svg>
      );

    case 'Brand Factory':
      return (
        <svg viewBox="0 0 188 42" className="h-8 w-auto max-w-full" aria-hidden="true">
          <text x="94" y="27" textAnchor="middle" fill="currentColor" fontFamily="Big Shoulders Display, Impact, sans-serif" fontWeight="900" fontSize="25" letterSpacing="2.2">
            BRAND <tspan fill="#d9141e">FACTORY</tspan>
          </text>
        </svg>
      );

    case 'Only Vimal':
    default:
      return (
        <svg viewBox="0 0 164 42" className="h-8 w-auto max-w-full" aria-hidden="true">
          <text x="82" y="28" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontWeight="700" fontSize="22" letterSpacing="4">
            VIMAL
          </text>
        </svg>
      );
  }
}
