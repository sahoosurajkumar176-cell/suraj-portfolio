export type ServiceTheme = 'digital' | 'marketing' | 'events';

export interface ServiceCategory {
  id: 'digital-solutions' | 'marketing-brand-growth' | 'events-experiences';
  number: string;
  title: string;
  tagline: string;
  description: string;
  theme: ServiceTheme;
  ctaLabel: string;
  services: string[];
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'digital-solutions',
    number: '01',
    title: 'Digital Solutions',
    tagline: 'Websites · Systems · Automation',
    description:
      'High-converting websites, digital ordering experiences, custom management platforms, and workflow automations engineered to streamline business operations.',
    theme: 'digital',
    ctaLabel: 'Enquire Digital Solutions',
    services: [
      'Business Website Development',
      'Café & Restaurant Websites',
      'Hotel & Resort Websites',
      'Doctor & Clinic Websites',
      'E-commerce Websites',
      'QR Digital Menus',
      'Café & Restaurant Management Systems',
      'Booking & Appointment Systems',
      'WhatsApp Automation',
      'Business Workflow Automation',
      'API Integrations',
      'Google Presence & Local SEO',
    ],
  },
  {
    id: 'marketing-brand-growth',
    number: '02',
    title: 'Marketing & Brand Growth',
    tagline: 'Identity · Content · Campaigns',
    description:
      'Cohesive brand positioning, high-impact visual production, and targeted social campaigns designed to elevate visibility and accelerate audience growth.',
    theme: 'marketing',
    ctaLabel: 'Enquire Brand Growth',
    services: [
      'Social Media Management',
      'Instagram Page Organization & Transformation',
      'Brand Development & Positioning',
      'Social Media Marketing',
      'Content Strategy & Planning',
      'Professional Photography & Videography',
      'Reels & Video Editing',
      'Social Media Advertising',
      'Influencer Collaborations',
      'Brand Promotions & Campaigns',
      'Online Brand Growth',
    ],
  },
  {
    id: 'events-experiences',
    number: '03',
    title: 'Events & Experiences',
    tagline: 'Celebrations · Production · Live',
    description:
      'End-to-end event planning, curated celebrations, professional sound and lighting production, and visual coverage for unforgettable moments.',
    theme: 'events',
    ctaLabel: 'Enquire Events & Experiences',
    services: [
      'Wedding Planning & Production',
      'Haldi & Mehendi Ceremonies',
      'Sangeet & Pre-Wedding Events',
      'Birthday Celebrations',
      'Private Parties',
      'Clubbing & DJ Nights',
      'Corporate Events',
      'Event Production',
      'DJ, Sound & Lighting',
      'Event Promotion',
      'Event Photography & Videography',
    ],
  },
];
