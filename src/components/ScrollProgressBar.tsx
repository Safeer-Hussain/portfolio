import React, { useEffect, useRef } from 'react';

/**
 * Slim top-edge scroll progress indicator driven via rAF and GPU scaleX.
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
      const scrollTop = window.scrollY;

      let progress = 0;
      if (maxScroll > 0) {
        if (scrollTop <= 0) {
          progress = 0;
        } else if (scrollTop >= maxScroll) {
          progress = 1;
        } else {
          progress = scrollTop / maxScroll;
        }
      }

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
      className="fixed top-0 left-0 right-0 z-[60] h-[2.5px] overflow-hidden pointer-events-none"
    >
      <div
        ref={barRef}
        style={{ transform: 'scaleX(0)' }}
        className="w-full h-full origin-left will-change-transform transition-none motion-reduce:transition-none bg-gradient-to-r from-sky-600 via-sky-500 to-cyan-500 dark:from-sky-500 dark:via-cyan-400 dark:to-cyan-300"
      />
    </div>
  );
};
