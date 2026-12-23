'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import GlobalSearchModal from './GlobalSearchModal';
import IndexMenu from './IndexMenu';
import ThemeToggle from './ThemeToggle';
import GlassPanel from './effects/GlassPanel';
import LogoMark from './landing/LogoMark';
import type { CurrentUser } from '@/lib/auth';

type Props = {
  currentUser?: CurrentUser | null;
};

export default function NavBar({ currentUser }: Props) {
  const pathname = usePathname();
  const [openIndexPath, setOpenIndexPath] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const indexOpen = openIndexPath === pathname;
  const visibleUnreadCount = currentUser ? unreadCount : 0;
  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      )) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    let isMounted = true;
    fetch('/api/notifications')
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (isMounted && data && typeof data.unreadCount === 'number') {
          setUnreadCount(data.unreadCount);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [currentUser, pathname]);

  return (
    <>
      <header className="topbar">
        <GlassPanel className="topbar__inner">
          <Link
            href="/welcome#hero"
            className="logo"
            aria-label="UGSOT Campus Hub welcome"
            onClick={(e) => {
              if (pathname === '/welcome') {
                e.preventDefault();
                const hero = document.getElementById('hero');
                if (hero) {
                  hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }
            }}
          >
            <LogoMark />
            <span>CampusHub<span className="brand-dot">.</span></span>
          </Link>
          <nav className="topbar__actions" aria-label="Main navigation">
            <button type="button" className="topbar-search" onClick={() => setSearchOpen(true)}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
              Search <kbd>⌘K</kbd>
            </button>
            {currentUser && (
              <Link
                href="/notifications"
                className="topbar-icon topbar-icon--bell"
                aria-label={`Notifications${visibleUnreadCount ? `, ${visibleUnreadCount} unread` : ''}`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                  <path d="M10 21h4" />
                </svg>
                {visibleUnreadCount > 0 && <span className="notification-count">{visibleUnreadCount}</span>}
              </Link>
            )}
            <ThemeToggle />
            {currentUser ? (
              <Link href="/profile" className="topbar-avatar" aria-label="My profile">
                {currentUser.name.slice(0, 1).toUpperCase()}
              </Link>
            ) : (
              <Link href="/auth/sign-in" className="topbar-signin">Sign in</Link>
            )}
            <button
              type="button"
              className="topbar-index"
              aria-expanded={indexOpen}
              aria-haspopup="dialog"
              onClick={() => setOpenIndexPath(pathname)}
            >
              Index
            </button>
          </nav>
        </GlassPanel>
      </header>
      <IndexMenu open={indexOpen} currentUser={currentUser ?? null} onClose={() => setOpenIndexPath(null)} />
      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
