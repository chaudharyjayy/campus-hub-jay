'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { CurrentUser } from '@/lib/auth';
import LogoMark from './LogoMark';
import styles from './welcome.module.css';

const links = [
  { href: '/opportunities', label: 'Opportunities' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/noticeboard', label: 'Noticeboard' },
];

export default function Nav({ currentUser }: { currentUser?: CurrentUser | null } = {}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  return (
    <header ref={header} className={styles.header} data-landing-nav data-theme="light">
      <div
        className={styles.headerInner}
        onBlur={event => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
        onKeyDown={event => {
          if (open && event.key === 'Escape') {
            setOpen(false);
            toggle.current?.focus();
          }
        }}
      >
        <Link
          href="#hero"
          className={styles.brand}
          aria-label="UGSOT Campus Hub"
          onClick={() => setOpen(false)}
        >
          <LogoMark />
          <span>UGSOT <span className={styles.brandHub}>CampusHub</span></span>
        </Link>
        <button
          type="button"
          ref={toggle}
          className={styles.menuToggle}
          aria-expanded={open}
          aria-controls="campus-menu"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          onClick={() => setOpen(!open)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d={open ? 'M5 5l14 14M19 5L5 19' : 'M3 6h18M3 12h18M3 18h18'} stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
        <nav id="campus-menu" className={styles.navigation} aria-label="Main navigation">
          {currentUser && <Link className={styles.menuDashboard} href="/">Dashboard</Link>}
          {links.map((link) => (
            <Link href={link.href} key={link.href}>
              <span className={styles.navRoll}>
                <span>{link.label}</span>
                <span aria-hidden="true">{link.label}</span>
              </span>
            </Link>
          ))}
        </nav>
        {currentUser ? (
          <div className={styles.account}>
            <Link href="/" className={styles.signIn}>Dashboard</Link>
            <Link
              href="/profile"
              aria-label="My profile"
              title={`Signed in as ${currentUser.name}`}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'var(--electric-blue, #2563eb)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 700,
                fontSize: 13,
                textDecoration: 'none',
              }}
            >
              {currentUser.name.slice(0, 1).toUpperCase()}
            </Link>
          </div>
        ) : (
          <Link href="/auth/sign-in" className={styles.signIn}>Sign in</Link>
        )}
      </div>
    </header>
  );
}
