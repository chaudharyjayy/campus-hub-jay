'use client';

import { useLayoutEffect, useRef, useState, ViewTransition } from 'react';
import { usePathname } from 'next/navigation';
import LogoMark from './landing/LogoMark';

const reduced = '(prefers-reduced-motion: reduce)';
const detail = /^\/(events|projects|students)\/[^/]+$/;
const major = new Set(['/', '/welcome', '/noticeboard', '/intro']);

// React supplies the old snapshot at commit, independent of prefetch/network timing.
function reveal(from: string, to: string) {
  if (matchMedia(reduced).matches || detail.test(from) || detail.test(to)) return;
  const large = major.has(from) || major.has(to);
  const duration = large ? 880 : 620;
  const root = document.documentElement;
  const easing = 'cubic-bezier(.65,0,.22,1)';
  const outgoing = root.animate([
    { opacity: 1, transform: 'scale(1)' },
    { opacity: .95, transform: 'scale(.97)', offset: .55 },
    { opacity: 0, transform: 'scale(.96)' },
  ], { pseudoElement: '::view-transition-old(root)', duration, easing, fill: 'both' });
  const incoming = root.animate(large ? [
    { clipPath: 'circle(0% at 50% 50%)', opacity: 1 },
    { clipPath: 'circle(8% at 50% 50%)', opacity: 1, offset: .26 },
    { clipPath: 'circle(72% at 50% 50%)', opacity: 1 },
  ] : [
    { opacity: 0, transform: 'translateY(14px) scale(.99)' },
    { opacity: 1, transform: 'translateY(0) scale(1)' },
  ], { pseudoElement: '::view-transition-new(root)', duration, easing, fill: 'both' });
  return () => { outgoing.cancel(); incoming.cancel(); };
}

export default function RouteIris() {
  const path = usePathname();
  const [intro] = useState(path === '/' || path === '/welcome');
  const previous = useRef(path);
  const origin = useRef(path);

  useLayoutEffect(() => {
    const old = previous.current;
    origin.current = old;
    previous.current = path;
    if (old === path || matchMedia(reduced).matches) return;
    // History restores and unsupported browsers can skip the snapshot handoff.
    let animation: Animation | undefined;
    const frame = requestAnimationFrame(() => {
      if (CSS.supports('selector(:active-view-transition)') && document.documentElement.matches(':active-view-transition')) return;
      animation = document.getElementById('route-content')?.animate(
        [{ opacity: .5, translate: '0 12px' }, { opacity: 1, translate: '0 0' }],
        { duration: 480, easing: 'cubic-bezier(.2,.75,.2,1)' });
    });
    return () => { cancelAnimationFrame(frame); animation?.cancel(); };
  }, [path]);

  return (
    <>
      {intro && <div className="route-iris route-iris--intro" aria-hidden="true"><LogoMark /></div>}
      <ViewTransition key={path} name="campus-route" default="none" share="route-change"
        onShare={() => reveal(origin.current, previous.current)}>
        <span className="route-marker" aria-hidden="true" />
      </ViewTransition>
    </>
  );
}
