import Link from 'next/link';
import LogoMark from './landing/LogoMark';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <Link href="/welcome#hero" className="site-footer__mark"><LogoMark /> UGSOT CampusHub</Link>
      <nav aria-label="Campus resources">
        <Link href="/students">Students</Link>
        <Link href="/mentorship">Mentorship</Link>
        <Link href="/events">Events</Link>
        <Link href="/projects">Projects</Link>
      </nav>
      <a href="#app-content">Back to top ↑</a>
    </footer>
  );
}
