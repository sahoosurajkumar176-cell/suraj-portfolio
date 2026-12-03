import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Globe, Loader2, Maximize2 } from 'lucide-react';
import type { WebsiteProject } from '../config/websites';

interface WebsitePreviewModalProps {
  project: WebsiteProject | null;
  onClose: () => void;
}

export default function WebsitePreviewModal({
  project,
  onClose,
}: WebsitePreviewModalProps) {
  const [isIframeLoading, setIsIframeLoading] = useState(true);

  useEffect(() => {
    if (!project) return;
    setIsIframeLoading(true);
  }, [project]);

  useEffect(() => {
    if (!project) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  const previewTarget = project?.previewUrl || project?.liveUrl || '';

  return (
    <AnimatePresence>
      {project && previewTarget && (
        <motion.div
          key="website-preview-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.name} Live Preview`}
          className="fixed inset-0 z-[100] flex flex-col bg-[#08080A]/95 backdrop-blur-2xl"
        >
          {/* Liquid-Glass Preview Toolbar */}
          <header className="flex items-center justify-between gap-3 px-4 sm:px-6 md:px-8 py-3 sm:py-3.5 bg-[#0C0C10]/90 border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.45)] flex-shrink-0">
            {/* Back Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to portfolio"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] hover:bg-white/[0.14] hover:border-white/40 px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-[#D7E2EA] transition-colors duration-200 cursor-pointer flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            {/* Center Project Identity Pill */}
            <div className="hidden sm:flex items-center gap-3 min-w-0 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10">
              <Globe className="w-3.5 h-3.5 text-[#B600A8] flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium uppercase tracking-wider text-white truncate">
                {project.name}
              </span>
              <span className="text-white/25">·</span>
              <span className="text-[11px] uppercase tracking-widest text-[#D7E2EA]/60 truncate">
                {project.category}
              </span>
            </div>

            {/* Fullscreen Button (opens independently in new tab) */}
            <a
              href={previewTarget}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.name} in fullscreen tab`}
              className="inline-flex items-center gap-2 rounded-full border border-[#D7E2EA]/40 hover:border-[#D7E2EA] bg-white/[0.06] hover:bg-[#D7E2EA] hover:text-[#0C0C0C] px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium uppercase tracking-widest text-[#D7E2EA] transition-colors duration-200 cursor-pointer flex-shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Fullscreen</span>
            </a>
          </header>

          {/* Isolated Live Website Viewport */}
          <div className="relative flex-1 w-full bg-[#0C0C0C] overflow-hidden">
            {isIframeLoading && (
              <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#0C0C0C]">
                <Loader2 className="w-7 h-7 text-[#D7E2EA] animate-spin" />
                <span className="text-xs uppercase tracking-[0.25em] text-[#D7E2EA]/60">
                  Loading Live Website...
                </span>
              </div>
            )}

            <iframe
              key={project.id}
              src={previewTarget}
              title={`${project.name} Live Website Preview`}
              onLoad={() => setIsIframeLoading(false)}
              className="w-full h-full border-0 block"
              allow="fullscreen; autoplay; accelerometer; gyroscope"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
