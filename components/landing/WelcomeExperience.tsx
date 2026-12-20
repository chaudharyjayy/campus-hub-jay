import Link from 'next/link';
import CardGallery from '@/components/CardGallery';
import type { CurrentUser } from '@/lib/auth';
import { getPublishedNoticeboardEvents } from '@/lib/db/noticeboard-events';
import { formatEventDateRange } from '@/lib/dates';
import type { NoticeboardCampusEvent } from '@/lib/types';
import Grain from './Grain';
import HeroFluid from './HeroFluid';
import LiveClock from './LiveClock';
import LogoMark from './LogoMark';
import Nav from './Nav';
import ScrollEffects from './ScrollEffects';
import SmoothScroll from './SmoothScroll';
import styles from './welcome.module.css';

const statementText = 'CampusHub helps UGSOT students find opportunities, join campus events, learn with peers, and share their projects.';
const statementWords = statementText.split(' ');

const destinations = [
  {
    number: '01',
    href: '/mentorship',
    label: 'Mentorship',
    description: 'Book a session with a senior or ask for a code review.',
  },
  {
    number: '02',
    href: '/leaderboard',
    label: 'Leaderboard',
    description: 'See community contributions and helpful answers.',
  },
  {
    number: '03',
    href: '/events',
    label: 'Events',
    description: 'Explore workshops, meetups, sprints and campus events.',
  },
];

const showcases = [
  {
    number: '01',
    href: '/opportunities',
    eyebrow: 'Find a next step',
    preview: 'Open calls',
    title: 'Opportunities',
    description: 'Browse internships, open-source programs, hackathons, fellowships and competitions.',
    details: ['Internships', 'Open source', 'Hackathons'],
    theme: styles.showcaseBlue,
  },
  {
    number: '02',
    href: '/community',
    eyebrow: 'Learn together',
    preview: 'Campus forum',
    title: 'Community',
    description: 'Ask questions, share discussions and find answers from other students.',
    details: ['Questions', 'Discussions', 'Announcements'],
    theme: styles.showcaseInk,
  },
  {
    number: '03',
    href: '/projects',
    eyebrow: 'Make work visible',
    preview: 'Student work',
    title: 'Projects',
    description: 'Show what you are building, explore project work and find collaborators.',
    details: ['Project showcase', 'GitHub links', 'Collaboration'],
    theme: styles.showcaseMint,
  },
];

export default async function WelcomeExperience({
  currentUser,
}: {
  currentUser?: CurrentUser | null;
} = {}) {
  let landingEventTeasers: NoticeboardCampusEvent[] = [];
  let eventLoadError = false;
  try {
    landingEventTeasers = await getPublishedNoticeboardEvents(2);
  } catch (error) {
    console.error('Unable to load landing page event listings.', error);
    eventLoadError = true;
  }

  return (
    <SmoothScroll>
      <div className={styles.welcomePage}>
        <Grain />
        <div className={styles.flight} data-flight aria-hidden="true">
          <div className={styles.cluster}><i /><i /><i /></div>
        </div>
        <a className={styles.skipLink} href="#landing-main">Skip to main content</a>
        <Nav currentUser={currentUser} />
        <main id="landing-main" tabIndex={-1}>
        <section id="hero" className={styles.hero} aria-labelledby="welcome-title" data-nav-theme="light">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><span /> UGSOT · ADYPU</p>
            <h1 id="welcome-title"><span>Build</span> <span>your</span> <span>next</span> <span>idea</span> <span>here.</span></h1>
            <p className={styles.heroDescription}>
              Meet students at UGSOT, find a team and share the projects you’re working on.
            </p>
            <div className={styles.heroActions}>
              {currentUser ? (
                <Link href="/" data-magnetic className={styles.primaryButton}>
                  Go to Dashboard <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <Link href="/auth/register" data-magnetic className={styles.primaryButton}>
                  Create account <span aria-hidden="true">↗</span>
                </Link>
              )}
              <a href="#destinations" className={styles.secondaryButton}>Explore campus <span aria-hidden="true">↓</span></a>
            </div>
            <LiveClock />
          </div>

          <div className={styles.camera}>
          <HeroFluid>
            <div className={styles.visualGrid} aria-hidden="true" />
            <span className={`${styles.orb} ${styles.orbBlue}`} data-parallax aria-hidden="true" />
            <span className={`${styles.orb} ${styles.orbCoral}`} data-parallax aria-hidden="true" />
            <span className={`${styles.orb} ${styles.orbMint}`} data-parallax aria-hidden="true" />
            <div className={styles.visualLogo} data-hero-mark data-parallax aria-hidden="true">
              <LogoMark large />
            </div>
            <div className={styles.visualLabel}>
              <span>CampusHub</span>
              <span>Learn · Build · Share</span>
            </div>
            <div className={styles.visualCard}>
              <p>YOUR CAMPUS, CONNECTED</p>
              <strong>Ideas move further together.</strong>
              <Link href="/community">Explore the community <span aria-hidden="true">↗</span></Link>
            </div>
          </HeroFluid>
          </div>
        </section>

        <div className={styles.signalBar} data-nav-theme="dark" aria-label="CampusHub connects students through learning, building and sharing">
          <span>Learn with others</span>
          <span aria-hidden="true">✳</span>
          <span>Build in the open</span>
          <span aria-hidden="true">✳</span>
          <span>Share what you know</span>
        </div>

        <div className={styles.story} data-story>
        <section
          className={styles.statement}
          aria-labelledby="statement-title"
          data-nav-theme="dark"
          data-statement
        >
          <div className={styles.statementInner}>
            <p className={styles.sectionEyebrow}>A campus community for people who make things</p>
            <h2 id="statement-title">Find your people. Build together.</h2>
            <p className={styles.statementText} aria-label={statementText}>
              {statementWords.map((word, index) => (
                <span key={`${word}-${index}`} data-statement-word aria-hidden="true">
                  {word}{index < statementWords.length - 1 ? ' ' : ''}
                </span>
              ))}
            </p>
          </div>
          <span className={styles.statementMark} data-parallax aria-hidden="true">U</span>
        </section>

        </div>
        <section id="destinations" className={styles.section} aria-labelledby="destinations-title" data-nav-theme="light">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionEyebrow}>Start anywhere</p>
              <h2 id="destinations-title">What you can do here</h2>
            </div>
            <p>Find a mentor, see who’s contributing or join an event.</p>
          </div>
          <div className={styles.destinationGrid}>
            {destinations.map((destination) => (
              <Link
                href={destination.href}
                data-hint="Open" className={styles.destinationCard}
                key={destination.number}
              >
                <span className={styles.destinationNumber}>{destination.number}</span>
                <span className={styles.destinationArrow} aria-hidden="true">↗</span>
                <span className={styles.destinationLabel}>{destination.label}</span>
                <span className={styles.destinationDescription}>{destination.description}</span>
              </Link>
            ))}
          </div>
        </section>

        <section
          className={`${styles.section} ${styles.showcaseSection}`}
          aria-labelledby="showcase-title"
          data-nav-theme="light"
        >
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionEyebrow}>A closer look</p>
              <h2 id="showcase-title">A hub for your next move</h2>
            </div>
            <p>Discover openings, ask a question or publish your work.</p>
          </div>
          <CardGallery featured className={styles.showcaseGrid} label="campus features">
            {showcases.map((showcase) => (
              <Link
                href={showcase.href}
                className={`${styles.showcaseCard} ${showcase.theme}`}
                data-showcase-card
                key={showcase.number}
              >
                <span className={styles.showcaseTopline}>
                  <span>{showcase.eyebrow}</span>
                  <span>{showcase.number}</span>
                </span>
                <span className={styles.showcasePreview} data-parallax aria-hidden="true">
                  <span className={styles.previewTitle}>{showcase.preview}</span>
                  <span className={styles.previewDetails}>
                    {showcase.details.map((detail) => <span key={detail}>{detail}</span>)}
                  </span>
                </span>
                <span className={styles.showcaseCopy}>
                  <strong>{showcase.title}</strong>
                  <span>{showcase.description}</span>
                </span>
                <span className={styles.showcaseArrow} aria-hidden="true">↗</span>
              </Link>
            ))}
          </CardGallery>
        </section>

        <section className={styles.noticeboard} aria-labelledby="noticeboard-title" data-nav-theme="light">
          <div className={styles.noticeboardIntro}>
            <p className={`${styles.sectionEyebrow} ${styles.noticeboardEyebrow}`}>
              Campus calendar
            </p>
            <h2 id="noticeboard-title">Keep up with what’s happening.</h2>
            <p>
              Campus organizers publish workshop, meetup and hackathon dates here.
            </p>
          </div>
          <div className={styles.noticeboardEvents}>
            {eventLoadError ? (
              <p className={styles.noticeboardMessage} role="alert">
                Live event listings are temporarily unavailable.
              </p>
            ) : landingEventTeasers.length ? (
              landingEventTeasers.map((event) => (
                <article className={styles.noticeboardEvent} key={event.id}>
                  <div className={styles.noticeboardEventCopy}>
                    <p>{event.category}</p>
                    <h3><Link href={`/events#event-${event.id}`}>{event.title}</Link></h3>
                  </div>
                  <div className={styles.noticeboardEventMeta}>
                    <span className={styles.noticeboardSample}>{event.mode}</span>
                    <time dateTime={event.start}>{formatEventDateRange(event.start, event.end)}</time>
                    <span>{event.place}</span>
                  </div>
                </article>
              ))
            ) : (
              <div className={styles.noticeboardMessage}>
                <strong>No upcoming events yet</strong>
                <p>In the meantime, <Link href="/community">ask the community</Link> about student-led meetups.</p>
              </div>
            )}
            <Link href="/noticeboard" className={styles.noticeboardLink}>
              View the Noticeboard <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>

        <section className={styles.closing} aria-labelledby="closing-title" data-nav-theme="dark">
          <p className={styles.sectionEyebrow}>Your next idea can start here</p>
          <div className={styles.finalMark} aria-hidden="true"><LogoMark /></div>
          <h2 id="closing-title">Make something that brings people <span>together.</span></h2>
          <div className={styles.closingActions}>
            {currentUser ? (
              <Link href="/" data-magnetic className={styles.primaryButton}>
                Go to Dashboard <span aria-hidden="true">→</span>
              </Link>
            ) : (
              <Link href="/auth/register" data-magnetic className={styles.primaryButton}>
                Create account <span aria-hidden="true">↗</span>
              </Link>
            )}
            <LiveClock />
          </div>
        </section>
        </main>
        <footer className={styles.footer} data-nav-theme="light">
          <a href="#hero" className={styles.brand}><LogoMark /> UGSOT CampusHub</a>
          <nav aria-label="Campus resources">
            <Link href="/students">Students</Link>
            <Link href="/mentorship">Mentorship</Link>
            <Link href="/events">Events</Link>
            <Link href="/projects">Projects</Link>
          </nav>
          <a href="#hero">Back to top ↑</a>
        </footer>
        <ScrollEffects />
      </div>
    </SmoothScroll>
  );
}
