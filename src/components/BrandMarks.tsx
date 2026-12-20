/**
 * Crisp inline vector brand logo marks for all 16 featured JMD Décor clients.
 * Zero external requests, instant sharp rendering in both light & dark themes.
 * (Swap any entry with an official press-kit SVG/PNG in public/img/brands/ if preferred.)
 */
export function BrandLogoMark({ name }: { name: string }) {
  switch (name) {
    case 'Nykaa Luxe':
      return (
        <svg viewBox="0 0 180 48" className="h-9 w-auto max-w-full" aria-hidden="true">
          <text x="90" y="25" textAnchor="middle" fill="#fc2779" fontFamily="Georgia, serif" fontWeight="700" fontSize="24" letterSpacing="4">
            NYKAA
          </text>
          <text x="90" y="40" textAnchor="middle" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="600" fontSize="10" letterSpacing="5">
            LUXE
          </text>
        </svg>
      );

    case 'Godrej Nature’s Basket':
      return (
        <svg viewBox="0 0 190 50" className="h-9 w-auto max-w-full" aria-hidden="true">
          <path d="M22 25 C22 14, 34 8, 42 15 C36 22, 30 27, 22 25 Z" fill="#689f38" />
          <path d="M24 27 C30 27, 36 29, 39 36 C31 37, 24 33, 24 27 Z" fill="#9c27b0" opacity="0.88" />
          <text x="50" y="24" fill="#5e2a84" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="20">
            Godrej
          </text>
          <text x="50" y="39" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="700" fontSize="8.6" letterSpacing="1.8">
            NATURE’S BASKET
          </text>
        </svg>
      );

    case 'Mango':
      return (
        <svg viewBox="0 0 180 44" className="h-7 w-auto max-w-full" aria-hidden="true">
          <text x="90" y="30" textAnchor="middle" fill="currentColor" fontFamily="Manrope, Arial, sans-serif" fontWeight="700" fontSize="25" letterSpacing="7">
            MANGO
          </text>
        </svg>
      );

    case 'GAP':
      return (
        <svg viewBox="0 0 96 50" className="h-10 w-auto max-w-full" aria-hidden="true">
          <rect x="20" y="2" width="56" height="46" fill="#00205b" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <text x="48" y="36" textAnchor="middle" fill="#ffffff" fontFamily="Georgia, 'Times New Roman', serif" fontWeight="400" fontSize="26" letterSpacing="1">
            GAP
          </text>
        </svg>
      );

    case 'NEXT':
      return (
        <svg viewBox="0 0 160 44" className="h-7 w-auto max-w-full" aria-hidden="true">
          <text x="80" y="32" textAnchor="middle" fill="currentColor" fontFamily="Manrope, Arial, sans-serif" fontWeight="800" fontSize="29" letterSpacing="3">
            next
          </text>
        </svg>
      );

    case 'Nautica':
      return (
        <svg viewBox="0 0 180 48" className="h-9 w-auto max-w-full" aria-hidden="true">
          {/* Spinnaker sailboat emblem */}
          <polygon points="90,3 79,23 90,21" fill="#0b3a66" />
          <polygon points="92,6 104,23 92,21" fill="#c81e28" />
          <text x="90" y="40" textAnchor="middle" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="700" fontSize="14.5" letterSpacing="4.5">
            NAUTICA
          </text>
        </svg>
      );

    case 'MR. D.I.Y.':
      return (
        <svg viewBox="0 0 156 50" className="h-10 w-auto max-w-full" aria-hidden="true">
          <rect x="8" y="4" width="140" height="42" rx="8" fill="#ffd200" stroke="#110d0e" strokeWidth="2" />
          {/* Stylized hammer mark */}
          <rect x="20" y="13" width="18" height="7" rx="1.5" fill="#d9141e" />
          <rect x="27" y="19" width="4.5" height="18" rx="1" fill="#110d0e" />
          <text x="92" y="33" textAnchor="middle" fill="#110d0e" fontFamily="Big Shoulders Display, Impact, sans-serif" fontWeight="900" fontSize="28" letterSpacing="1.2">
            MR.DIY
          </text>
        </svg>
      );

    case 'LUSH':
      return (
        <svg viewBox="0 0 160 46" className="h-8 w-auto max-w-full" aria-hidden="true">
          <rect x="18" y="4" width="124" height="38" rx="4" fill="#110d0e" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
          <text x="80" y="32" textAnchor="middle" fill="#ffffff" fontFamily="Manrope, Arial, sans-serif" fontWeight="800" fontSize="25" letterSpacing="4">
            LUSH
          </text>
        </svg>
      );

    case 'Palmonas':
      return (
        <svg viewBox="0 0 190 46" className="h-8 w-auto max-w-full" aria-hidden="true">
          <polygon points="22,23 30,13 38,23 30,33" fill="none" stroke="#c89d54" strokeWidth="2" />
          <circle cx="30" cy="23" r="2.2" fill="#c89d54" />
          <text x="110" y="29" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontWeight="600" fontSize="17" letterSpacing="4">
            PALMONAS
          </text>
        </svg>
      );

    case 'Smartworks':
      return (
        <svg viewBox="0 0 185 46" className="h-8 w-auto max-w-full" aria-hidden="true">
          <rect x="12" y="10" width="24" height="24" rx="5" fill="#1f4ea3" />
          <path d="M19 27 C19 22, 29 22, 29 17" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
          <text x="108" y="29" textAnchor="middle" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="700" fontSize="18" letterSpacing="0.5">
            smartworks
          </text>
        </svg>
      );

    case 'Wonderchef':
      return (
        <svg viewBox="0 0 188 46" className="h-8 w-auto max-w-full" aria-hidden="true">
          <path d="M16 27 C12 20, 19 11, 27 14 C31 9, 41 11, 41 18 C46 19, 45 27, 40 27 Z" fill="#c9242b" />
          <rect x="17" y="28" width="23" height="5" rx="1" fill="#c9242b" />
          <text x="116" y="29" textAnchor="middle" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="15.5" letterSpacing="1.6">
            WONDERCHEF
          </text>
        </svg>
      );

    case 'Ballantine’s':
      return (
        <svg viewBox="0 0 188 48" className="h-9 w-auto max-w-full" aria-hidden="true">
          <path d="M94 3 L103 6 V13 C103 18 98 21 94 23 C90 21 85 18 85 13 V6 Z" fill="#c8a24a" />
          <path d="M94 6 L100 8 V12.5 C100 16 97 18.2 94 19.6 C91 18.2 88 16 88 12.5 V8 Z" fill="#171213" />
          <text x="94" y="40" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize="19">
            Ballantine’s
          </text>
        </svg>
      );

    case 'Hypercity':
      return (
        <svg viewBox="0 0 180 46" className="h-8 w-auto max-w-full" aria-hidden="true">
          <rect x="14" y="10" width="26" height="26" rx="6" fill="#0066b3" />
          <text x="27" y="29" textAnchor="middle" fill="#ffffff" fontFamily="Manrope, sans-serif" fontWeight="900" fontSize="16">
            H
          </text>
          <text x="106" y="29" textAnchor="middle" fill="currentColor" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="18">
            Hyper<tspan fill="#f26522">CITY</tspan>
          </text>
        </svg>
      );

    case 'Big Bazaar':
      return (
        <svg viewBox="0 0 176 48" className="h-9 w-auto max-w-full" aria-hidden="true">
          <rect x="12" y="6" width="152" height="36" rx="5" fill="#1b4d9a" />
          <rect x="12" y="34" width="152" height="8" rx="2" fill="#f37021" />
          <text x="88" y="27" textAnchor="middle" fill="#ffffff" fontFamily="Big Shoulders Display, Impact, sans-serif" fontWeight="900" fontSize="22" letterSpacing="2">
            BIG BAZAAR
          </text>
        </svg>
      );

    case 'Brand Factory':
      return (
        <svg viewBox="0 0 168 48" className="h-9 w-auto max-w-full" aria-hidden="true">
          <rect x="20" y="5" width="128" height="38" fill="#1a1516" stroke="#d9141e" strokeWidth="2.5" />
          <text x="84" y="22" textAnchor="middle" fill="#ff3a45" fontFamily="Big Shoulders Display, sans-serif" fontWeight="900" fontSize="15" letterSpacing="2.8">
            BRAND
          </text>
          <text x="84" y="37" textAnchor="middle" fill="#ffffff" fontFamily="Big Shoulders Display, sans-serif" fontWeight="900" fontSize="15" letterSpacing="2.2">
            FACTORY
          </text>
        </svg>
      );

    case 'Only Vimal':
    default:
      return (
        <svg viewBox="0 0 164 48" className="h-9 w-auto max-w-full" aria-hidden="true">
          <ellipse cx="82" cy="24" rx="58" ry="18" fill="none" stroke="#c81e28" strokeWidth="2.2" />
          <text x="82" y="30" textAnchor="middle" fill="currentColor" fontFamily="Georgia, serif" fontWeight="700" fontSize="18" letterSpacing="3">
            VIMAL
          </text>
        </svg>
      );
  }
}
