'use client';

import { useLayoutEffect, useRef } from 'react';

export default function MetricNumber({ value }: { value: number }) {
  const output = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  useLayoutEffect(() => {
    const node = output.current!;
    const start = last.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const show = (number: number) => {
      last.current = number;
      node.textContent = String(number);
    };
    const finish = () => { cancelAnimationFrame(frame); show(value); };
    if (motion.matches || start === value || !Number.isInteger(value)) return finish();
    const began = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - began) / 500));
      show(Math.round(value + (start - value) * (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    show(start);
    frame = requestAnimationFrame(tick);
    motion.addEventListener('change', finish);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', finish);
    };
  }, [value]);
  return <><span className="sr-only">{value}</span><span aria-hidden="true" ref={output}>{value}</span></>;
}
