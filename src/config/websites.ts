export interface WebsiteProject {
  /** Unique identifier for React key and future filtering */
  id: string;
  /** Display index number (e.g., "01", "02") */
  number: string;
  /** Website / project name */
  name: string;
  /** Category or industry tag */
  category: string;
  /** Concise summary of the website & build */
  description: string;
  /** Path to screenshot inside /public or external preview URL */
  thumbnail: string;
  /** Isolated local showcase path for embedded live iframe preview */
  previewUrl?: string;
  /** Full live URL (must include https:// or isolated subpath) */
  liveUrl: string;
  /** Clean display hostname shown inside the preview frame */
  domainLabel: string;
}

/**
 * Dynamic showcase configuration for "Selected Projects / Websites I've Built".
 * To add a new website, append an object below and place its screenshot in /public/projects/.
 */
export const WEBSITES: WebsiteProject[] = [
  {
    id: 'dr-ananya-mohanty',
    number: '01',
    name: 'Dr. Ananya Mohanty',
    category: 'Healthcare & Clinical',
    description:
      'Official clinical consultation platform for Dr. Ananya Mohanty (MD Internal Medicine, Gold Medalist), crafted with a dark editorial UI, patient appointment booking, clinical expertise showcase, and seamless WhatsApp integration.',
    thumbnail: '/projects/dr-ananya-mohanty.png',
    liveUrl: 'https://drananyamohanty.in',
    domainLabel: 'drananyamohanty.in',
  },
  {
    id: 'butterly',
    number: '02',
    name: 'Butterly',
    category: '3D & WebGL Experiences',
    description:
      'Interactive 3D product landing page featuring a custom GLB Danish butter cookie tin, real-time Three.js lighting and rotation controls, smooth Lenis scroll choreography, and tactile storefront interactions.',
    thumbnail: '/projects/previews/butterly.png',
    previewUrl: '/showcase/butterly/',
    liveUrl: '/showcase/butterly/',
    domainLabel: 'butterly · 3D WebGL',
  },
  {
    id: 'haldoren',
    number: '03',
    name: 'Haldoren',
    category: 'Creative & Brand Showcase',
    description:
      'Motion design portfolio featuring a GSAP-driven laptop dive transition, interactive corner navigation pills, ambient video hero reels, and responsive showreel storytelling.',
    thumbnail: '/projects/previews/haldoren.png',
    previewUrl: '/showcase/haldoren/',
    liveUrl: '/showcase/haldoren/',
    domainLabel: 'haldoren · Motion Portfolio',
  },
  {
    id: 'maison-vell',
    number: '04',
    name: 'Maison Vell',
    category: 'Fashion & Lifestyle',
    description:
      'Runway depth lookbook where six editorial looks stand in perspective and smooth drag or wheel interactions bring each garment forward with refined typography.',
    thumbnail: '/projects/previews/maison-vell.png',
    previewUrl: '/showcase/maison-vell/',
    liveUrl: '/showcase/maison-vell/',
    domainLabel: 'maison-vell · Runway Lookbook',
  },
  {
    id: 'frostgate-kitchen',
    number: '05',
    name: 'Frostgate Kitchen',
    category: 'Food & Hospitality',
    description:
      'Multi-layer parallax scroll-dive experience combining 19 atmospheric architectural plates, masked depth transitions, and Lenis smooth scrolling.',
    thumbnail: '/projects/previews/frostgate-kitchen.png',
    previewUrl: '/showcase/frostgate-kitchen/',
    liveUrl: '/showcase/frostgate-kitchen/',
    domainLabel: 'frostgate-kitchen · Scroll Dive',
  },
  {
    id: 'vell-studio',
    number: '06',
    name: 'Vell Studio',
    category: 'Fashion & Lifestyle',
    description:
      'Interactive virtual character creator and styling studio with live outfit, hair, realism slider, lighting filter controls, and curated look library.',
    thumbnail: '/projects/previews/vell-studio.png',
    previewUrl: '/showcase/vell-studio/',
    liveUrl: '/showcase/vell-studio/',
    domainLabel: 'vell-studio · Virtual Styling',
  },
  {
    id: 'gelato-lab',
    number: '07',
    name: 'Gelato Lab',
    category: 'Food & Hospitality',
    description:
      'Artisan gelato showcase built around an interactive marble lazy-Susan flavour carousel, dynamic palette shifts, and tactile scoop presentation.',
    thumbnail: '/projects/previews/gelato-lab.png',
    previewUrl: '/showcase/gelato-lab/',
    liveUrl: '/showcase/gelato-lab/',
    domainLabel: 'gelato-lab · Interactive Carousel',
  },
  {
    id: 'berrywell',
    number: '08',
    name: 'Berrywell',
    category: 'Food & Hospitality',
    description:
      'Split-word typography smoothie bowl storefront with kinetic bowl transitions, flavour variant switching, quantity controls, and bold color blocking.',
    thumbnail: '/projects/previews/berrywell.png',
    previewUrl: '/showcase/berrywell/',
    liveUrl: '/showcase/berrywell/',
    domainLabel: 'berrywell · Storefront Slider',
  },
  {
    id: 'stacks',
    number: '09',
    name: 'Stacks',
    category: '3D & WebGL Experiences',
    description:
      'Pinned scroll-story buttermilk pancake experience powered by Three.js and Canvas visuals, pairing editorial typography with animated syrup and stack scenes.',
    thumbnail: '/projects/previews/stacks.png',
    previewUrl: '/showcase/stacks/',
    liveUrl: '/showcase/stacks/',
    domainLabel: 'stacks · Three.js Story',
  },
  {
    id: 'try-the-look-runway',
    number: '10',
    name: 'Try the Look Runway',
    category: 'Fashion & Lifestyle',
    description:
      'Shoppable runway showcase presenting six head-to-toe styled looks with interactive garment hotspot pins, piece breakdowns, and bundle pricing.',
    thumbnail: '/projects/previews/try-the-look-runway.png',
    previewUrl: '/showcase/try-the-look-runway/',
    liveUrl: '/showcase/try-the-look-runway/',
    domainLabel: 'try-the-look · Runway UI',
  },
  {
    id: 'embers-foundry',
    number: '11',
    name: 'Embers Foundry',
    category: 'Creative & Brand Showcase',
    description:
      'Atmospheric craft landing page blending ambient hero video, glowing particle canvas embers, sculpted typography, and interactive showreel cards.',
    thumbnail: '/projects/previews/embers-foundry.png',
    previewUrl: '/showcase/embers-foundry/',
    liveUrl: '/showcase/embers-foundry/',
    domainLabel: 'embers-foundry · Visual Story',
  },
  {
    id: 'blendy',
    number: '12',
    name: 'Blendy',
    category: 'Food & Hospitality',
    description:
      'Animated smoothie flavour slider using GSAP, Canvas fruit particles, and custom bundled display fonts across Berry, Kiwi, Banana, and Strawberry flavours.',
    thumbnail: '/projects/previews/blendy.png',
    previewUrl: '/showcase/blendy/',
    liveUrl: '/showcase/blendy/',
    domainLabel: 'blendy · Flavour Slider',
  },
  {
    id: 'noche-viva',
    number: '13',
    name: 'Noche Viva',
    category: '3D & WebGL Experiences',
    description:
      'Havana after-dark interactive experience where a sunlit colonial street splits open, slides out building by building, and reveals a neon Canvas nightscape.',
    thumbnail: '/projects/previews/noche-viva.png',
    previewUrl: '/showcase/noche-viva/',
    liveUrl: '/showcase/noche-viva/',
    domainLabel: 'noche-viva · Street Split',
  },
  {
    id: 'lumen-and-wick',
    number: '14',
    name: 'Lumen & Wick',
    category: 'Fashion & Lifestyle',
    description:
      'Luxury candle house landing page with glowing particle ember effects, heritage editorial cards, smooth Lenis scrolling, and ambient video transitions.',
    thumbnail: '/projects/previews/lumen-and-wick.png',
    previewUrl: '/showcase/lumen-and-wick/',
    liveUrl: '/showcase/lumen-and-wick/',
    domainLabel: 'lumen-and-wick · Editorial',
  },
  {
    id: 'aeris-sky-homes',
    number: '15',
    name: 'AERIS Sky Homes',
    category: '3D & WebGL Experiences',
    description:
      'Custom WebGL2 shader experience streaming high-resolution architectural textures into a continuous infinite-zoom dive through sky residences with live elevation.',
    thumbnail: '/projects/previews/aeris-sky-homes.png',
    previewUrl: '/showcase/aeris-sky-homes/',
    liveUrl: '/showcase/aeris-sky-homes/',
    domainLabel: 'aeris-sky-homes · WebGL2',
  },
  {
    id: 'savarra',
    number: '16',
    name: 'Savarra',
    category: 'Food & Hospitality',
    description:
      'Safari lodge investment landing page built with GSAP ScrollTrigger, SplitText typography, Lenis smooth scroll, and layered canvas atmospheres.',
    thumbnail: '/projects/previews/savarra.png',
    previewUrl: '/showcase/savarra/',
    liveUrl: '/showcase/savarra/',
    domainLabel: 'savarra · Lodge Investment',
  },
];
