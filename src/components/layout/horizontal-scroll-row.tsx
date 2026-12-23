'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

type HorizontalScrollRowProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Swipeable row with edge fades that appear only while more content is hidden
 * on that side. Scrolls the `aria-current` child into view on mount.
 */
export function HorizontalScrollRow({
  children,
  className,
}: HorizontalScrollRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }
    // Right-to-left rows scroll from 0 toward negative scrollLeft values.
    const rtl = el.closest('[dir]')?.getAttribute('dir') === 'rtl';
    const update = () => {
      const offset = Math.abs(el.scrollLeft);
      const start = offset > 1;
      const end = offset + el.clientWidth < el.scrollWidth - 1;
      setEdges((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end },
      );
    };
    const active = el.querySelector<HTMLElement>('[aria-current]');
    if (active) {
      const centered =
        active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2;
      el.scrollLeft = rtl
        ? centered - (el.scrollWidth - el.clientWidth)
        : centered;
    }
    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={ref}
        className={cn(
          'scrollbar-none relative snap-x overflow-x-auto',
          className,
        )}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-0 start-0 w-8 bg-linear-to-r rtl:bg-linear-to-l from-background to-transparent transition-opacity',
          edges.start ? 'opacity-100' : 'opacity-0',
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-0 end-0 w-8 bg-linear-to-l rtl:bg-linear-to-r from-background to-transparent transition-opacity',
          edges.end ? 'opacity-100' : 'opacity-0',
        )}
      />
    </div>
  );
}
