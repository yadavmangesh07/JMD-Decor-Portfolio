export interface ProcessStage {
  id: string;
  num: string;
  title: string;
  shortTitle: string;
  badge: string;
  description: string;
  outputs: string[];
}

export const PROCESS_STAGES: ProcessStage[] = [
  {
    id: 'order',
    num: '01',
    title: 'Order & Brief',
    shortTitle: 'Order',
    badge: 'Brief locked',
    description:
      'Share your brand artwork, site photos, approximate frontage width, and launch target. We align scope, finish direction, and schedule before work begins.',
    outputs: ['Artwork & logo intake', 'Scope & finish spec', 'Approved project quote'],
  },
  {
    id: 'survey',
    num: '02',
    title: 'Site Survey & CAD',
    shortTitle: 'Survey',
    badge: 'Exact elevation',
    description:
      'Our team visits the site to capture fascia dimensions, wall structure, electrical access, and viewing sightlines — then prepares fabrication-ready shop drawings.',
    outputs: ['On-site measurements', 'Power & mount mapping', 'Scale CAD elevation'],
  },
  {
    id: 'materials',
    num: '03',
    title: 'Material & LED Spec',
    shortTitle: 'Spec',
    badge: 'Component stack',
    description:
      'ACP sheets, acrylic faces, stainless steel returns, drivers, and LED modules are selected and matched to your brand palette and indoor or outdoor exposure.',
    outputs: ['ACP & acrylic pairing', 'LED brightness & IP rating', 'Color & diffuser match'],
  },
  {
    id: 'fabrication',
    num: '04',
    title: 'CNC & Fabrication',
    shortTitle: 'Build',
    badge: 'In-house build',
    description:
      'Every panel and letter is routed, laser-cut, bent, welded, finished, and wired under one roof inside our Goregaon workshop for tight seams and crisp edges.',
    outputs: ['CNC & laser routing', '3D letter bending & weld', 'Internal LED wiring'],
  },
  {
    id: 'testing',
    num: '05',
    title: 'Bench QA & Light Test',
    shortTitle: 'QA',
    badge: '100% lit check',
    description:
      'Before leaving the workshop, assemblies are powered up to inspect luminance uniformity, thermal stability, electrical load, and weatherproof sealing.',
    outputs: ['Even glow inspection', 'Power load verification', 'Seal & finish sign-off'],
  },
  {
    id: 'delivery',
    num: '06',
    title: 'Packing & Delivery',
    shortTitle: 'Deliver',
    badge: 'Safe transit',
    description:
      'Finished signage is foam-wrapped, crated in rigid protective frames, strapped securely for transit, and dispatched straight to your site on schedule.',
    outputs: ['Protective crating', 'Strapped safe transit', 'Scheduled site drop'],
  },
  {
    id: 'installation',
    num: '07',
    title: 'Site Installation',
    shortTitle: 'Install',
    badge: 'Live handover',
    description:
      'Our trained rigging crew mounts, wires, aligns, and powers on your sign at site — clean, secure, and ready to light up your facade from day one.',
    outputs: ['Trained rigging & mount', 'Clean electrical hook-up', 'Switch-on handover'],
  },
  {
    id: 'support',
    num: '08',
    title: 'After-Sales Support',
    shortTitle: 'Support',
    badge: 'Ongoing care',
    description:
      'Our partnership continues after switch-on with preventive maintenance, LED and driver replacements, facade cleaning, and rapid repairs whenever you need us.',
    outputs: ['Periodic care checks', 'LED & driver servicing', 'Rapid repair response'],
  },
];
