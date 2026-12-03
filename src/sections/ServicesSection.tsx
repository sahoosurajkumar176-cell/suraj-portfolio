import { ArrowRight, Code2, Sparkles, TrendingUp } from 'lucide-react';
import FadeIn from '../components/FadeIn';
import ContactButton from '../components/ContactButton';
import { useContactModal } from '../context/ContactModalContext';
import {
  SERVICE_CATEGORIES,
  type ServiceCategory,
  type ServiceTheme,
} from '../config/services';

interface ThemeStyles {
  card: string;
  glow: string;
  numberStyle: { color: string; WebkitTextStroke: string };
  badge: string;
  iconBox: string;
  heading: string;
  description: string;
  divider: string;
  serviceTile: string;
  serviceIndex: string;
  serviceLabel: string;
  ctaButton: string;
  ctaStyle?: React.CSSProperties;
}

const THEME_MAP: Record<ServiceTheme, ThemeStyles> = {
  digital: {
    card: 'bg-[#0C0C0C] border-2 border-[#0C0C0C] text-[#D7E2EA] shadow-[0_24px_60px_rgba(12,12,12,0.18)]',
    glow: 'radial-gradient(650px circle at 15% 0%, rgba(215, 226, 234, 0.12), transparent 65%)',
    numberStyle: { color: '#0C0C0C', WebkitTextStroke: '1.5px #D7E2EA' },
    badge: 'bg-white/[0.06] border border-[#D7E2EA]/20 text-[#D7E2EA]',
    iconBox: 'bg-white/[0.08] border border-[#D7E2EA]/25 text-[#D7E2EA]',
    heading: 'text-[#D7E2EA]',
    description: 'text-[#D7E2EA]/70',
    divider: 'border-white/10',
    serviceTile:
      'bg-white/[0.04] border border-white/10 hover:border-[#D7E2EA]/50 hover:bg-white/[0.08]',
    serviceIndex: 'text-[#D7E2EA]/40',
    serviceLabel: 'text-[#D7E2EA]',
    ctaButton:
      'rounded-full border-2 border-[#D7E2EA] text-[#D7E2EA] hover:bg-[#D7E2EA] hover:text-[#0C0C0C]',
  },
  marketing: {
    card: 'bg-[#F8F4FA] border-2 border-[#7621B0]/25 text-[#0C0C0C] shadow-[0_20px_50px_rgba(118,33,176,0.08)]',
    glow: 'radial-gradient(650px circle at 85% 0%, rgba(182, 0, 168, 0.12), rgba(118, 33, 176, 0.05) 50%, transparent 75%)',
    numberStyle: { color: '#F8F4FA', WebkitTextStroke: '1.5px #7621B0' },
    badge: 'bg-[#B600A8]/10 border border-[#B600A8]/30 text-[#7621B0]',
    iconBox: 'bg-[#7621B0]/10 border border-[#7621B0]/25 text-[#B600A8]',
    heading: 'text-[#0C0C0C]',
    description: 'text-[#0C0C0C]/70',
    divider: 'border-[#0C0C0C]/10',
    serviceTile:
      'bg-white border border-[#0C0C0C]/10 hover:border-[#B600A8]/60 hover:shadow-[0_6px_20px_rgba(182,0,168,0.1)]',
    serviceIndex: 'text-[#B600A8]/70',
    serviceLabel: 'text-[#0C0C0C]',
    ctaButton: 'rounded-full text-white hover:opacity-90',
    ctaStyle: {
      background:
        'linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)',
      boxShadow:
        '0px 4px 12px rgba(181, 1, 167, 0.25), 4px 4px 12px #7721B1 inset',
    },
  },
  events: {
    card: 'bg-[#140E0C] border-2 border-[#BE4C00]/45 text-[#D7E2EA] shadow-[0_24px_60px_rgba(12,12,12,0.22)]',
    glow: 'radial-gradient(650px circle at 50% 0%, rgba(190, 76, 0, 0.22), rgba(182, 0, 168, 0.08) 50%, transparent 75%)',
    numberStyle: { color: '#140E0C', WebkitTextStroke: '1.5px #E87A30' },
    badge: 'bg-[#BE4C00]/15 border border-[#BE4C00]/40 text-[#FFB078]',
    iconBox: 'bg-[#BE4C00]/15 border border-[#BE4C00]/40 text-[#FF944D]',
    heading: 'text-[#D7E2EA]',
    description: 'text-[#D7E2EA]/70',
    divider: 'border-white/10',
    serviceTile:
      'bg-white/[0.04] border border-white/10 hover:border-[#BE4C00]/70 hover:bg-[#BE4C00]/[0.08]',
    serviceIndex: 'text-[#FF944D]/70',
    serviceLabel: 'text-[#D7E2EA]',
    ctaButton:
      'rounded-full border-2 border-[#E87A30] text-[#FFB078] hover:bg-[#BE4C00] hover:border-[#BE4C00] hover:text-white',
  },
};

function CategoryIcon({ theme }: { theme: ServiceTheme }) {
  if (theme === 'digital') return <Code2 className="w-5 h-5" />;
  if (theme === 'marketing') return <TrendingUp className="w-5 h-5" />;
  return <Sparkles className="w-5 h-5" />;
}

function ServiceCategoryCard({
  category,
  index,
}: {
  category: ServiceCategory;
  index: number;
}) {
  const { openContactModal } = useContactModal();
  const styles = THEME_MAP[category.theme];

  return (
    <FadeIn delay={index * 0.08} y={30}>
      <article
        id={category.id}
        className={`relative rounded-[32px] sm:rounded-[40px] md:rounded-[48px] p-6 sm:p-8 md:p-12 overflow-hidden scroll-mt-8 transition-all duration-300 ${styles.card}`}
      >
        {/* Subtle Category Ambient Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: styles.glow }}
        />

        <div className="relative z-10 flex flex-col gap-6 sm:gap-8">
          {/* Category Header */}
          <div className={`flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 sm:pb-8 border-b ${styles.divider}`}>
            <div className="flex items-start sm:items-center gap-4 sm:gap-7">
              <span
                className="font-black select-none flex-shrink-0"
                style={{
                  fontSize: 'clamp(3rem, 7vw, 5.5rem)',
                  lineHeight: 0.9,
                  ...styles.numberStyle,
                }}
              >
                {category.number}
              </span>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${styles.iconBox}`}
                  >
                    <CategoryIcon theme={category.theme} />
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] sm:text-xs font-medium uppercase tracking-wider sm:tracking-widest ${styles.badge}`}
                  >
                    {category.tagline}
                  </span>
                </div>

                <h3
                  className={`font-black uppercase tracking-tight leading-none ${styles.heading}`}
                  style={{ fontSize: 'clamp(1.6rem, 3.6vw, 3rem)' }}
                >
                  {category.title}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openContactModal(category.id)}
              style={styles.ctaStyle}
              className={`self-start lg:self-auto inline-flex items-center gap-2.5 px-6 py-3 sm:px-7 sm:py-3.5 text-xs sm:text-sm font-medium uppercase tracking-widest transition-all duration-200 cursor-pointer flex-shrink-0 ${styles.ctaButton}`}
            >
              <span>{category.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Concise Category Description */}
          <p
            className={`font-light leading-relaxed max-w-3xl text-sm sm:text-base md:text-lg ${styles.description}`}
          >
            {category.description}
          </p>

          {/* Services Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5">
            {category.services.map((serviceName, idx) => (
              <div
                key={serviceName}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 hover:-translate-y-0.5 ${styles.serviceTile}`}
              >
                <span
                  className={`text-xs font-semibold tracking-widest flex-shrink-0 ${styles.serviceIndex}`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span
                  className={`text-sm sm:text-[15px] font-normal leading-snug ${styles.serviceLabel}`}
                >
                  {serviceName}
                </span>
              </div>
            ))}
          </div>
        </div>
      </article>
    </FadeIn>
  );
}

export default function ServicesSection() {
  return (
    <section
      id="services"
      className="bg-white rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-28 sm:pb-32 md:pb-40"
    >
      <div className="max-w-6xl mx-auto">
        <FadeIn delay={0} y={40}>
          <h2
            className="text-[#0C0C0C] font-black uppercase text-center mb-8 sm:mb-10 md:mb-12"
            style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
          >
            Services
          </h2>
        </FadeIn>

        {/* Services Navigation in Exact Requested Order */}
        <FadeIn delay={0.1} y={20}>
          <nav
            aria-label="Services categories"
            className="flex items-center justify-center gap-2.5 sm:gap-4 flex-wrap mb-14 sm:mb-18 md:mb-20"
          >
            {SERVICE_CATEGORIES.map((category) => (
              <a
                key={category.id}
                href={`#${category.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#0C0C0C]/20 bg-[#0C0C0C]/[0.03] hover:bg-[#0C0C0C] hover:text-white hover:border-[#0C0C0C] px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-medium uppercase tracking-wider text-[#0C0C0C] transition-colors duration-200 cursor-pointer"
              >
                <span className="opacity-50 font-semibold">{category.number}</span>
                <span>{category.title}</span>
              </a>
            ))}
          </nav>
        </FadeIn>

        {/* Three Service Category Blocks */}
        <div className="flex flex-col gap-8 sm:gap-10 md:gap-12">
          {SERVICE_CATEGORIES.map((category, i) => (
            <ServiceCategoryCard key={category.id} category={category} index={i} />
          ))}
        </div>

        {/* Bottom General Enquiry CTA */}
        <FadeIn delay={0.15} y={20}>
          <div className="mt-14 sm:mt-18 md:mt-20 pt-10 border-t border-[#0C0C0C]/15 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.2em] text-[#0C0C0C]/55 font-medium">
                Custom Scope & Multi-Service Packages
              </p>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-black uppercase text-[#0C0C0C] tracking-tight">
                Ready to build or grow your brand?
              </h3>
            </div>
            <ContactButton />
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
