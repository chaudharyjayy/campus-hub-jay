'use client';

import { Children, useEffect, useRef, useState, type ReactNode } from 'react';

export default function CardGallery({ children, label, className, featured = false }: {
  children: ReactNode;
  label: string;
  className: string;
  featured?: boolean;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [sliding, setSliding] = useState(featured);
  const [edges, setEdges] = useState({ first: true, last: false });
  const drag = useRef<{ x: number; left: number; time: number; speed: number } | null>(null);

  const count = Children.count(children);
  useEffect(() => {
    const row = track.current;
    if (!row || !sliding) return;
    const update = () => {
      const first = row.scrollLeft < 2;
      const last = row.scrollWidth - row.clientWidth - row.scrollLeft < 2;
      setEdges(prev => prev.first === first && prev.last === last ? prev : { first, last });
    };
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener('scroll', update);
    return () => {
      observer.disconnect();
      row.removeEventListener('scroll', update);
    };
  }, [count, sliding]);

  function move(direction: number) {
    const row = track.current!;
    const step = row.firstElementChild!.clientWidth + parseFloat(getComputedStyle(row).columnGap);
    row.scrollTo({ left: (Math.round(row.scrollLeft / step) + direction) * step });
  }

  if (count < 2) return <div className={className}>{children}</div>;
  return (
    <div className="gallery" role="group" aria-label={label}>
      <div className="gallery-tools">
        {!featured && <button type="button" aria-pressed={sliding} onClick={() => setSliding(!sliding)}>Gallery view</button>}
        {sliding && <>
          <button type="button" aria-label={`Previous ${label}`} disabled={edges.first} onClick={() => move(-1)}>←</button>
          <button type="button" aria-label={`Next ${label}`} disabled={edges.last} onClick={() => move(1)}>→</button>
        </>}
      </div>
      <div ref={track} className={className + (sliding ? ' gallery-track' : '')}
        onDragStart={event => { if (sliding) event.preventDefault(); }}
        onPointerDown={event => {
          if (!sliding || event.button || event.pointerType !== 'mouse' ||
              (event.target as Element).closest('button,input,textarea,select')) return;
          drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, time: event.timeStamp, speed: 0 };
        }}
        onPointerMove={event => {
          const row = event.currentTarget;
          if (!drag.current || !event.buttons) return;
          const dx = drag.current.x - event.clientX;
          if (Math.abs(dx) < 6 && !row.hasPointerCapture(event.pointerId)) return;
          if (!row.hasPointerCapture(event.pointerId)) row.setPointerCapture(event.pointerId);
          const elapsed = Math.max(8, event.timeStamp - drag.current.time);
          const speed = (drag.current.left + dx - row.scrollLeft) / elapsed;
          drag.current.speed = Math.max(-3, Math.min(3, speed));
          drag.current.time = event.timeStamp;
          row.dataset.dragging = '';
          row.style.setProperty('--drag-angle', (-drag.current.speed * .65) + 'deg');
          row.scrollLeft = drag.current.left + dx;
        }}
        onPointerLeave={() => { drag.current = null; }}
        onPointerUp={event => {
          const row = event.currentTarget;
          const gesture = drag.current;
          drag.current = null;
          if (!gesture || !row.hasPointerCapture(event.pointerId)) return;
          delete row.dataset.dragging;
          row.style.removeProperty('--drag-angle');
          if (event.timeStamp - gesture.time < 90 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const distance = Math.min(row.clientWidth * .75, Math.abs(gesture.speed) * 190);
            row.scrollBy({ left: Math.sign(gesture.speed) * distance, behavior: 'smooth' });
          }
        }}
        onLostPointerCapture={event => {
          delete event.currentTarget.dataset.dragging;
          event.currentTarget.style.removeProperty('--drag-angle');
          drag.current = null;
        }}
      >{children}</div>
    </div>
  );
}
