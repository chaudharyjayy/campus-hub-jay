'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function GlobalMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const bar = document.getElementById('scroll-progress');
    const header = document.querySelector('.topbar');
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const update = () => {
      header?.classList.toggle('topbar--scrolled', scrollY > 8);
      const height = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${height > 0 ? scrollY / height : 0})`;
    };
    // Pages can stream in after this shell mounts.
    const pointer = (event: PointerEvent) => {
      if (!motion.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
      const hero = event.target.closest<HTMLElement>('.page .hero');
      const artwork = hero?.querySelector<HTMLElement>('.orbit');
      if (hero && artwork) {
        if (event.type === 'pointermove') {
          const rect = hero.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - .5;
          const y = (event.clientY - rect.top) / rect.height - .5;
          artwork.style.setProperty('--tilt', `rotateX(${-y * 14}deg) rotateY(${x * 18}deg)`);
        } else if (!(event.relatedTarget instanceof Node && hero.contains(event.relatedTarget))) {
          artwork.style.removeProperty('--tilt');
        }
      }
      const card = event.target.closest<HTMLElement>('[data-showcase-card], [data-hint], .gallery-track > article, .student-card, .mentor-card');
      if (card && event.type === 'pointermove' && !event.buttons) {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty('--light-x', Math.round(x * 100) + '%');
        card.style.setProperty('--light-y', Math.round(y * 100) + '%');
        card.style.setProperty('--lift', `rotateX(${(0.5 - y) * 4}deg) rotateY(${(x - 0.5) * 5}deg)`);
      }
      const button = event.target.closest<HTMLElement>('[data-magnetic], .hero-copy .btn--primary, .topbar-signin');
      if (!button) return;
      const leave = event.type === 'pointerout';
      if (leave && event.relatedTarget instanceof Node && button.contains(event.relatedTarget)) return;
      const bounds = button.getBoundingClientRect();
      button.style.setProperty('--magnetic-x', leave ? '0px' : `${(event.clientX - bounds.left - bounds.width / 2) * .09}px`);
      button.style.setProperty('--magnetic-y', leave ? '0px' : `${(event.clientY - bounds.top - bounds.height / 2) * .09}px`);
    };
    let frame = 0;
    const schedulePointer = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => pointer(event));
    };
    const leavePointer = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      pointer(event);
    };
    update();
    const size = new ResizeObserver(update);
    size.observe(document.body);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    document.addEventListener('pointermove', schedulePointer);
    document.addEventListener('pointerout', leavePointer);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      document.removeEventListener('pointermove', schedulePointer);
      document.removeEventListener('pointerout', leavePointer);
    };
  }, [pathname]);
  return <span id="scroll-progress" className="scroll-progress" aria-hidden="true" />;
}
