import { useCallback, useMemo, useState } from 'react';
import { ArrowUpRight, Eye, Globe, Maximize2 } from 'lucide-react';
import FadeIn from '../components/FadeIn';
import WebsitePreviewModal from '../components/WebsitePreviewModal';
import { WEBSITES, type WebsiteProject } from '../config/websites';

function WebsiteCard({
  project,
  index,
  isSingleFeatured,
  onPreview,
}: {
  project: WebsiteProject;
  index: number;
  isSingleFeatured: boolean;
  onPreview: (project: WebsiteProject) => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <FadeIn delay={(index % 2) * 0.08} y={24}>
      <article
        className={`group relative rounded-[32px] sm:rounded-[40px] md:rounded-[48px] border border-[#D7E2EA]/25 hover:border-[#D7E2EA]/70 bg-[#101014] overflow-hidden transition-colors duration-300 ${
          isSingleFeatured
            ? 'grid grid-cols-1 lg:grid-cols-12 items-stretch'
            : 'flex flex-col h-full'
        }`}
      >
        {/* Subtle ambient hover glow aligned with portfolio palette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(600px circle at 50% 0%, rgba(182, 0, 168, 0.12), rgba(118, 33, 176, 0.06) 45%, transparent 75%)',
          }}
        />

        {/* Website Browser Preview Frame */}
        <div
          className={`relative z-10 p-4 sm:p-6 ${
            isSingleFeatured ? 'lg:col-span-7 lg:p-8' : ''
          }`}
        >
          <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-[#08080A] shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
            {/* Minimalist Browser Header Bar */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#15151B] border-b border-white/10">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
              </div>
              <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/[0.04] border border-white/5 text-[11px] text-[#D7E2EA]/70 tracking-wide truncate max-w-[200px] sm:max-w-xs">
                <Globe className="w-3 h-3 text-[#D7E2EA]/50 flex-shrink-0" />
                <span className="truncate">{project.domainLabel}</span>
              </div>
              <div className="w-8" />
            </div>

            {/* Website Screenshot / Thumbnail */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0C0C0C]">
              {!imgError ? (
                <img
                  src={project.thumbnail}
                  alt={`${project.name} website preview`}
                  loading="lazy"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#D7E2EA]/50 p-6 text-center">
                  <Globe className="w-8 h-8 opacity-50" />
                  <span className="text-sm uppercase tracking-widest">
                    {project.domainLabel}
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0C0C]/35 via-transparent to-transparent opacity-60 group-hover:opacity-25 transition-opacity duration-500"
              />
            </div>
          </div>
        </div>

        {/* Project Metadata & Live Website CTA */}
        <div
          className={`relative z-10 flex flex-col justify-between gap-6 px-5 pb-6 sm:px-7 sm:pb-8 ${
            isSingleFeatured
              ? 'lg:col-span-5 lg:py-10 lg:pr-10 lg:pl-2'
              : 'flex-1 pt-1'
          }`}
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span
                className="text-[#0C0C0C] font-black select-none"
                style={{
                  fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                  lineHeight: 1,
                  WebkitTextStroke: '1.25px #D7E2EA',
                }}
              >
                {project.number}
              </span>

              <span className="inline-flex items-center rounded-full border border-[#D7E2EA]/25 bg-white/[0.04] px-3.5 py-1 text-[11px] sm:text-xs font-light uppercase tracking-widest text-[#D7E2EA]/80">
                {project.category}
              </span>
            </div>

            <h3
              className="text-[#D7E2EA] font-medium uppercase tracking-tight leading-tight"
              style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.35rem)' }}
            >
              {project.name}
            </h3>

            <p className="text-[#D7E2EA]/70 font-light leading-relaxed text-sm sm:text-base">
              {project.description}
            </p>
          </div>

          <div className="pt-3 flex items-center justify-between gap-3 flex-wrap border-t border-white/10">
            <span className="text-xs uppercase tracking-widest text-[#D7E2EA]/45 font-light">
              {project.domainLabel}
            </span>

            <div className="flex items-center gap-2.5 flex-wrap">
              {project.previewUrl ? (
                <>
                  <button
                    type="button"
                    onClick={() => onPreview(project)}
                    aria-label={`Live preview for ${project.name}`}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#D7E2EA] bg-[#D7E2EA] text-[#0C0C0C] hover:bg-transparent hover:text-[#D7E2EA] px-5 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-medium uppercase tracking-widest transition-colors duration-200 cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Preview</span>
                  </button>

                  <a
                    href={project.previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.name} in fullscreen tab`}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#D7E2EA]/35 hover:border-[#D7E2EA] px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm text-[#D7E2EA] font-medium uppercase tracking-widest transition-colors duration-200 hover:bg-white/[0.08]"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Fullscreen</span>
                  </a>
                </>
              ) : (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit live website for ${project.name}`}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#D7E2EA] px-6 py-2.5 sm:px-7 sm:py-3 text-xs sm:text-sm text-[#D7E2EA] font-medium uppercase tracking-widest transition-colors duration-200 hover:bg-[#D7E2EA] hover:text-[#0C0C0C]"
                >
                  <span>Live Website</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </FadeIn>
  );
}

export default function WebsitesSection() {
  const categories = useMemo(
    () => Array.from(new Set(WEBSITES.map((item) => item.category))),
    []
  );
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [previewProject, setPreviewProject] = useState<WebsiteProject | null>(null);
  const handleClosePreview = useCallback(() => setPreviewProject(null), []);

  const visibleWebsites = useMemo(() => {
    if (activeCategory === 'All') return WEBSITES;
    return WEBSITES.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const isSingleFeatured = visibleWebsites.length === 1;

  return (
    <section
      id="websites"
      className="relative bg-[#0C0C0C] rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 z-10 px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32"
    >
      <div className="max-w-6xl mx-auto">
        <FadeIn delay={0} y={40}>
          <div className="flex flex-col items-center text-center mb-12 sm:mb-16 md:mb-20 gap-3 sm:gap-4">
            <span className="text-[#D7E2EA]/60 font-light uppercase tracking-[0.25em] text-xs sm:text-sm">
              Selected Projects
            </span>
            <h2
              className="hero-heading font-black uppercase leading-none tracking-tight text-center"
              style={{ fontSize: 'clamp(2.6rem, 9vw, 120px)' }}
            >
              Websites I&apos;ve Built
            </h2>
          </div>
        </FadeIn>

        {/* Automatically renders category filters when multiple categories exist */}
        {categories.length > 1 && (
          <FadeIn delay={0.1} y={20}>
            <div className="flex items-center justify-center gap-2.5 flex-wrap mb-10 sm:mb-14">
              {['All', ...categories].map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs uppercase tracking-widest transition-colors duration-200 border ${
                      isActive
                        ? 'bg-[#D7E2EA] text-[#0C0C0C] border-[#D7E2EA] font-medium'
                        : 'bg-transparent text-[#D7E2EA]/70 border-[#D7E2EA]/25 hover:border-[#D7E2EA]/60 font-light'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </FadeIn>
        )}

        <div
          className={
            isSingleFeatured
              ? 'grid grid-cols-1 gap-8'
              : 'grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8'
          }
        >
          {visibleWebsites.map((project, i) => (
            <WebsiteCard
              key={project.id}
              project={project}
              index={i}
              isSingleFeatured={isSingleFeatured}
              onPreview={setPreviewProject}
            />
          ))}
        </div>
      </div>

      <WebsitePreviewModal
        project={previewProject}
        onClose={handleClosePreview}
      />
    </section>
  );
}
