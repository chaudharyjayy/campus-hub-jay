'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { CurrentUser } from '@/lib/auth';
import { getVisibleSiteNavigationGroups } from './site-navigation';

const symbols: Record<string, string> = {
  '/': 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
  '/welcome': 'M12 2v20M2 12h20M5 5l14 14M19 5 5 19',
  '/projects': 'M3 4h7l2 3h9v13H3Z M3 10h18',
  '/events': 'M3 5h18v16H3Z M3 10h18M8 3v4m8-4v4M8 15h2m4 0h2',
  '/students': 'M15 20a6 6 0 0 0-12 0M9 4a4 4 0 1 0 .01 0M16 5a3.5 3.5 0 0 1 0 7M17 15q4 1 4 5',
  '/community': 'M3 4h18v13H9l-6 4Z M8 9h8m-8 4h4',
  '/noticeboard': 'M4 3h16v18H4Z M8 8h8m-8 4h8m-8 4h4',
  '/mentorship': 'M2 9 12 4l10 5-10 5Z M6 11v6q6 5 12 0v-6M22 9v8',
  '/opportunities': 'M3 7h18v13H3ZM9 7V4h6v3M3 12q9 4 18 0M12 13v3',
  '/leaderboard': 'M3 21v-9h6v9M9 21V4h6v17m0-12h6v12M2 21h20',
  '/verify': 'M12 2 3 6v6q1 6 9 10 8-4 9-10V6ZM8 12l3 3 5-6',
  '/profile': 'M12 3a4.5 4.5 0 1 0 .01 0M4 21a8 6 0 0 1 16 0Z',
  '/notifications': 'M3 18h18l-3-5V9a6 6 0 1 0-12 0v4ZM10 21h4',
};

export default function SiteRail({ currentUser }: { currentUser: CurrentUser | null }) {
  const pathname = usePathname();
  const groups = getVisibleSiteNavigationGroups(currentUser);

  return (
    <aside className="site-rail">
      {groups.map((group) => (
        <nav key={group.label} aria-label={group.label} className="site-rail__group">
          <h2 className="mono">{group.label}</h2>
          {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href || pathname.startsWith(item.href + '/') ? 'page' : undefined}
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
                  <path d={symbols[item.href] ?? 'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z'} />
                </svg>
                {item.label}
              </Link>
          ))}
        </nav>
      ))}
    </aside>
  );
}
