import React, { useEffect, useRef } from 'react';

/**
 * Slim top-edge reading/scroll progress indicator driven via rAF and GPU scaleX.
 */
export const ScrollProgressBar: React.FC = () => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frameId = 0;

    const updateProgress = () => {
      frameId = 0;
      const bar = barRef.current;
      if (!bar) return;

      const root = document.documentElement;
      const maxScroll = root.scrollHeight - window.innerHeight;

      if (maxScroll <= 0) {
        bar.style.opacity = '0';
        bar.style.transform = 'scaleX(0)';
        return;
      }

      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.opacity = progress > 0 ? '1' : '0';
      bar.style.transform = `scaleX(${progress})`;
    };

    const scheduleUpdate = () => {
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(scheduleUpdate)
        : null;
    resizeObserver?.observe(document.documentElement);

    return () => {
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[60] h-[2.5px] pointer-events-none"
    >
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)', opacity: 0 }}
        className="w-full h-full origin-left will-change-transform bg-gradient-to-r from-sky-700 via-sky-500 to-cyan-500 dark:from-sky-600 dark:via-sky-400 dark:to-cyan-300 shadow-[0_1px_6px_rgba(2,132,199,0.22)] dark:shadow-[0_1px_8px_rgba(34,211,238,0.25)] transition-opacity duration-150 motion-reduce:transition-none"
      />
    </div>
  );
};
