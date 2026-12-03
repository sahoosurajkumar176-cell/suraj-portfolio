import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import FadeIn from '../components/FadeIn';
import Magnet from '../components/Magnet';
import ContactButton from '../components/ContactButton';
import { useContactModal } from '../context/ContactModalContext';
import { SERVICE_CATEGORIES } from '../config/services';

const NAV_LINKS = ['About', 'Services', 'Websites', 'Contact'];

const PORTRAIT_URL =
  'https://shrug-person-78902957.figma.site/_components/v2/d24c01ad3a56fc65e942a1f501eb73db42d7cf9a/Rectangle_40443.81459862.png';

export default function HeroSection() {
  const { openContactModal } = useContactModal();
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const servicesDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        servicesDropdownRef.current &&
        !servicesDropdownRef.current.contains(event.target as Node)
      ) {
        setServicesMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <section className="min-h-screen h-screen flex flex-col justify-between relative" style={{ overflowX: 'clip' }}>
      <FadeIn delay={0} y={-20} as="nav" className="relative z-30">
        <div className="flex justify-between items-center gap-2 px-4 sm:px-6 md:px-10 pt-6 md:pt-8">
          {NAV_LINKS.map((link) => {
            if (link === 'Services') {
              return (
                <div
                  key={link}
                  ref={servicesDropdownRef}
                  className="relative flex items-center"
                  onMouseEnter={() => setServicesMenuOpen(true)}
                  onMouseLeave={() => setServicesMenuOpen(false)}
                >
                  <a
                    href="#services"
                    onClick={() => setServicesMenuOpen(false)}
                    className="text-[#D7E2EA] font-medium uppercase tracking-wider text-xs sm:text-sm md:text-lg lg:text-[1.4rem] transition-opacity duration-200 hover:opacity-70 cursor-pointer whitespace-nowrap"
                  >
                    {link}
                  </a>
                  <button
                    type="button"
                    aria-label="Toggle services categories menu"
                    aria-expanded={servicesMenuOpen}
                    onClick={() => setServicesMenuOpen((prev) => !prev)}
                    className="ml-1 text-[#D7E2EA]/75 hover:text-[#D7E2EA] transition-transform duration-200 cursor-pointer p-0.5"
                  >
                    <ChevronDown
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 ${
                        servicesMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {servicesMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-40 w-64 sm:w-72"
                      >
                        <div className="rounded-2xl bg-[#101014]/95 backdrop-blur-xl border border-white/15 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.75)] flex flex-col gap-1">
                          {SERVICE_CATEGORIES.map((category) => (
                            <a
                              key={category.id}
                              href={`#${category.id}`}
                              onClick={() => setServicesMenuOpen(false)}
                              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left hover:bg-white/[0.08] transition-colors duration-150 cursor-pointer"
                            >
                              <span className="text-[11px] font-semibold tracking-widest text-[#B600A8]">
                                {category.number}
                              </span>
                              <span className="text-xs sm:text-sm font-medium uppercase tracking-wider text-[#D7E2EA] truncate">
                                {category.title}
                              </span>
                            </a>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                onClick={(e) => {
                  if (link === 'Contact') {
                    e.preventDefault();
                    openContactModal();
                  }
                }}
                className="text-[#D7E2EA] font-medium uppercase tracking-wider text-xs sm:text-sm md:text-lg lg:text-[1.4rem] transition-opacity duration-200 hover:opacity-70 cursor-pointer whitespace-nowrap"
              >
                {link}
              </a>
            );
          })}
        </div>
      </FadeIn>

      {/* Middle empty space: Portrait centered directly above heading */}
      <div className="flex-1 flex items-center justify-center relative z-10 px-4 min-h-0">
        <Magnet
          padding={150}
          strength={3}
          activeTransition="transform 0.3s ease-out"
          inactiveTransition="transform 0.6s ease-in-out"
          className="w-[200px] sm:w-[260px] md:w-[320px] lg:w-[380px] max-h-[38vh] flex items-center justify-center"
        >
          <FadeIn delay={0.4} y={30}>
            <img
              src={PORTRAIT_URL}
              alt="Suraj, 3D creator"
              className="w-full h-auto max-h-[36vh] object-contain select-none pointer-events-none"
              draggable={false}
            />
          </FadeIn>
        </Magnet>
      </div>

      <div className="flex flex-col relative z-20">
        <div className="overflow-hidden">
          <FadeIn
            delay={0.15}
            y={40}
            as="h1"
            className="hero-heading font-black uppercase tracking-tight leading-none whitespace-nowrap w-full text-center text-[14vw] sm:text-[15vw] md:text-[16vw] lg:text-[17.5vw]"
          >
            Hi, i&apos;m Suraj
          </FadeIn>
        </div>

        <div className="flex justify-between items-end pb-7 sm:pb-8 md:pb-10 px-6 md:px-10">
          <FadeIn delay={0.35} y={20}>
            <p
              className="text-[#D7E2EA] font-light uppercase tracking-wide leading-snug max-w-[160px] sm:max-w-[220px] md:max-w-[260px]"
              style={{ fontSize: 'clamp(0.75rem, 1.4vw, 1.5rem)' }}
            >
              a 3d creator driven by crafting striking and unforgettable projects
            </p>
          </FadeIn>

          <FadeIn delay={0.5} y={20}>
            <ContactButton />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
