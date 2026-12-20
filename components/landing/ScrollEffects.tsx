'use client';

import { useEffect } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import styles from './welcome.module.css';
import { LANDING_CONFIG } from './landing.config';

type TriggerTask = {
  element: HTMLElement;
  type: 'nav' | 'parallax' | 'statement';
};

function compareDocumentOrder(first: TriggerTask, second: TriggerTask): number {
  if (first.element === second.element) return 0;
  const position = first.element.compareDocumentPosition(second.element);
  if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
  if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
  return 0;
}

export default function ScrollEffects() {
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('[data-landing-nav]');
    const navSections = gsap.utils.toArray<HTMLElement>('[data-nav-theme]');
    const parallaxTargets = gsap.utils.toArray<HTMLElement>('[data-parallax]');
    const statement = document.querySelector<HTMLElement>('[data-statement]');
    const showcaseCards = gsap.utils.toArray<HTMLElement>('[data-showcase-card]');
    const tasks: TriggerTask[] = [
      ...navSections.map((element) => ({ element, type: 'nav' as const })),
      ...parallaxTargets.map((element) => ({ element, type: 'parallax' as const })),
      ...(statement ? [{ element: statement, type: 'statement' as const }] : []),
    ].sort(compareDocumentOrder);
    const motionQuery = window.matchMedia(
      `(min-width: ${LANDING_CONFIG.motion.mobileBreakpointPx + 1}px) and (pointer: fine) and (prefers-reduced-motion: no-preference)`,
    );
    let context: gsap.Context | undefined;
    let disposed = false;

    const setNavThemeAtCurrentPosition = () => {
      if (!nav) return;
      const triggerLine = nav.offsetHeight;
      const currentSection = navSections.reduce<HTMLElement | null>((active, section) => {
        if (section.getBoundingClientRect().top <= triggerLine) return section;
        return active;
      }, null);
      nav.dataset.theme = currentSection?.dataset.navTheme === 'dark' ? 'dark' : 'light';
    };

    // Group words by their actual baseline, including after fonts load or text zoom changes.
    const title = document.getElementById('welcome-title');
    const lines = () => {
      const words = Array.from(title?.children ?? []) as HTMLElement[];
      const tops = words.map(word => word.offsetTop);
      const rows = [...new Set(tops)];
      words.forEach((word, i) => word.style.setProperty('--line', String(rows.indexOf(tops[i]))));
    };
    const resize = new ResizeObserver(lines);
    if (title) resize.observe(title);
    lines();

    const buildTriggers = () => {
      context?.revert();
      setNavThemeAtCurrentPosition();
      context = gsap.context(() => {
        if (motionQuery.matches) {
          const art = document.querySelector<HTMLElement>('.' + styles.camera);
          const story = document.querySelector<HTMLElement>('[data-story]');
          if (art && story) {
            const settle = gsap.quickTo(art, 'skewY', { duration: .42, ease: 'power3.out' });
            const rest = gsap.delayedCall(.09, () => settle(0)).pause();
            ScrollTrigger.create({
              trigger: '#hero', start: 'top top', end: 'bottom top',
              onUpdate: self => { settle(gsap.utils.clamp(-2, 2, self.getVelocity() / -950)); rest.restart(true); },
              onToggle: () => settle(0),
            });
            gsap.fromTo('#statement-title', { y: 42, clipPath: 'inset(0 0 100%)' }, {
              y: 0, clipPath: 'inset(-10%)', ease: 'none',
              scrollTrigger: { trigger: story, start: 'top 82%', end: 'top 30%', scrub: .18 },
            });
            const flight = document.querySelector<HTMLElement>('[data-flight]');
            const finish = document.querySelector<HTMLElement>('.' + styles.finalMark);
            const source = art.querySelector<HTMLElement>('.' + styles.orbBlue);
            if (flight && finish && source) {
              // Keep one set of spheres in viewport space, even as the sections scroll underneath.
              const cluster = flight.firstElementChild!;
              const journey = gsap.timeline({
                defaults: { ease: 'sine.inOut' },
                scrollTrigger: { start: 0, end: 'max', scrub: .18, invalidateOnRefresh: true },
              });
              journey.fromTo(flight, {
                x: () => art.getBoundingClientRect().left + art.clientWidth * .1 + source.offsetWidth / 2,
                y: () => art.getBoundingClientRect().top + scrollY + art.clientHeight * .12 + source.offsetHeight / 2,
                opacity: 0, scale: 1,
              }, { x: () => innerWidth * .91, y: () => innerHeight * .31, opacity: 1, scale: .75, duration: .18 }, 0)
                .to(flight, { x: () => innerWidth * .92, y: () => innerHeight * .56, scale: .6, duration: .14 })
                .to(flight, { x: () => innerWidth * .975, y: () => innerHeight * .32, scale: .19, duration: .13 })
                .to(flight, { y: () => innerHeight * .72, scale: .16, duration: .36 })
                .to(flight, { x: () => innerWidth * .5,
                  y: () => finish.getBoundingClientRect().top + scrollY + finish.offsetHeight / 2 - ScrollTrigger.maxScroll(window),
                  scale: .32, duration: .16 })
                .to(flight, { opacity: 0, scale: .08, duration: .03 })
                .to(source, { opacity: 0, duration: .09 }, .025)
                .fromTo(cluster, { rotationZ: -45 },
                  { rotationZ: 675, ease: 'none', duration: 1 }, 0)
                .fromTo(cluster.children, { z: 0, x: 0, y: 0 },
                  { x: i => [0, 82, -70][i], y: i => [0, -35, 58][i], z: i => [0, 54, -46][i], duration: .19 }, .1)
                .to(cluster.children, { z: i => [0, -66, 82][i], duration: .28, repeat: 1, yoyo: true }, .29)
                .to(cluster.children, { x: 0, y: 0, z: 0, duration: .12 }, .85)
                .fromTo(finish, { scale: .45, opacity: 0, rotate: -24 },
                  { scale: 1, opacity: 1, rotate: 0, duration: .05 }, .95);
            }
          }
          gsap.fromTo('#destinations a', {
            y: i => 50 + 18 * i, rotation: i => (i - 1) * 5, scale: .94,
          }, {
            y: 0, rotation: 0, scale: 1, stagger: .1, ease: 'power2.out',
            scrollTrigger: { trigger: '#destinations', start: 'top 85%', end: 'center 54%', scrub: .18 },
          });
          gsap.to('.' + styles.camera, {
            scale: .82,
            rotationX: 7,
            transformPerspective: 950,
            ease: 'none',
            scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true },
          });
        }
        tasks.forEach(({ element, type }, index) => {
          if (type === 'nav') {
            ScrollTrigger.create({
              trigger: element,
              start: () => `top ${nav?.offsetHeight ?? 0}px`,
              end: () => `bottom ${nav?.offsetHeight ?? 0}px`,
              onEnter: () => {
                if (nav) nav.dataset.theme = element.dataset.navTheme === 'dark' ? 'dark' : 'light';
              },
              onEnterBack: () => {
                if (nav) nav.dataset.theme = element.dataset.navTheme === 'dark' ? 'dark' : 'light';
              },
            });
            return;
          }

          if (!motionQuery.matches) return;

          if (type === 'statement') {
            const words = gsap.utils.toArray<HTMLElement>('[data-statement-word]', element);
            if (!words.length) return;
            gsap.fromTo(
              words,
              { opacity: 0.68 },
              {
                opacity: 1,
                ease: 'none',
                stagger: LANDING_CONFIG.motion.wordStaggerSeconds,
                scrollTrigger: {
                  trigger: element.parentElement,
                  start: 'top 68%',
                  end: 'bottom 76%',
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              },
            );
            return;
          }

          gsap.to(element, {
            yPercent: index % 2 === 0
              ? -LANDING_CONFIG.motion.parallaxMaxPercent
              : LANDING_CONFIG.motion.parallaxMaxPercent,
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        });

        if (motionQuery.matches && showcaseCards.length) {
          gsap.fromTo(
            showcaseCards,
            {
              y: LANDING_CONFIG.motion.showcaseRevealOffsetPx,
              rotation: i => (i - 1) * 7,
              scale: .94,
              transformOrigin: '50% 50%',
            },
            {
              rotation: 0,
              scale: 1,
              y: 0,
              duration: LANDING_CONFIG.motion.showcaseRevealDurationSeconds,
              stagger: LANDING_CONFIG.motion.showcaseRevealStaggerSeconds,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: showcaseCards[0].parentElement,
                start: 'top 96%',
                end: 'top 51%',
                scrub: .22,
                invalidateOnRefresh: true,
              },
            },
          );
        }
      });
      ScrollTrigger.refresh();
    };

    const refresh = () => {
      if (!disposed) ScrollTrigger.refresh();
    };
    const images = Array.from(document.images).filter((image) => !image.complete);
    images.forEach((image) => {
      image.addEventListener('load', refresh);
      image.addEventListener('error', refresh);
    });

    motionQuery.addEventListener('change', buildTriggers);
    buildTriggers();
    void document.fonts.ready.then(refresh);
    window.addEventListener('load', refresh, { once: true });

    return () => {
      disposed = true;
      resize.disconnect();
      motionQuery.removeEventListener('change', buildTriggers);
      window.removeEventListener('load', refresh);
      images.forEach((image) => {
        image.removeEventListener('load', refresh);
        image.removeEventListener('error', refresh);
      });
      context?.revert();
    };
  }, []);

  return null;
}
