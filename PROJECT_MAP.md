# CampusHub · UGSOT project map

This source review covers 30 page routes, 57 API routes, one auth callback, 79 files under components (71 TSX modules), and 29 library modules. The component and handler indexes below link to the implementation. Counts refer to files, so a module like icons.tsx can supply several components.

## How the app fits together

CampusHub connects campus discovery with participation. A student can find someone by skill, invite them to a hackathon, manage invitations on their profile, and later retrieve a certificate. Organizers publish events, manage teams and attendance, and handle reports. Projects, community posts, mentorship and opportunities offer other ways to collaborate.

- **Rendering** — Next.js App Router, TypeScript and React. Server pages generally load identity and initial data. Interactive views maintain local state and call route handlers for changes. The root [layout](app/layout.tsx) loads Inter, Space Grotesk and JetBrains Mono, the shell and the session-aware intro. [Template](app/template.tsx), [loading](app/loading.tsx), [error](app/error.tsx) and [missing page](app/not-found.tsx) cover route transitions and exceptional states.
- **Navigation** — [SiteShell](components/SiteShell.tsx) selects the layout. Standard pages get NavBar, SiteRail and SiteFooter. Landing pages retain the footer. Auth, intro, onboarding and noticeboard use an immersive layout. The navigation groups change with identity and role. ThemeToggle switches color themes. Global search spans published events, people, projects, posts and opportunities. The navbar fetches notifications for signed-in users.
- **Identity** — [Browser auth](lib/auth-client.ts) connects Firebase email and Google flows to the session endpoint. AuthSessionSync helps keep the browser and server session aligned. [Server auth](lib/auth.ts) reads the token cookie and resolves the profile. The roles are student and organizer. Admin handling also references an email allowlist. [Proxy](proxy.ts) passes requests through. Check page, API and [Firestore rules](firestore.rules) separately when changing permissions.
- **Storage** — [DB client](lib/db/client.ts) implements a table-like query builder and named operations over [Firestore REST](lib/db/firestore-rest.ts). Some local variables still say supabase. Trace those through createDbClient. [Domain types](lib/types.ts) and [database types](lib/db/database.types.ts) describe different representations. [Firebase setup](FIREBASE_SETUP.md), [configuration](firebase.json) and [seed script](scripts/seed-firestore.mjs) support setup. No seed or deployment was run.
- **Visual system** — Root styles load in order from components.css, phase2.css, intro.css, auth.css and globals.css. Landing and noticeboard also use CSS modules. Shared primitives include buttons, inputs, tags, cards, avatars, date blocks, pills, icons and SVG definitions. Landing motion uses GSAP and Lenis. Shader components include motion, viewport and capability checks. Inspect both LiquidLogo modules when changing the logo.

## Page guide

The descriptions cover implemented UI and source paths. They do not certify production data, account permissions or successful browser interactions.

### Entry and accounts

| Route | Experience |
|---|---|
| `/` | Guests see WelcomeExperience. Members see a greeting, today's events, a week preview, calendar, registration context, recent community posts, teammate discovery and feature suggestions with voting. |
| `/welcome` | Landing page for either audience. Animated hero, navigation, clock, feature destinations, showcase, up to two published event teasers, noticeboard and account-aware calls to action. |
| `/intro` | Forces the Open Source Club intro through the root IntroScreen. The page itself returns null. Normal visits use a sessionStorage flag and signed-in state. |
| `/auth/sign-in` | Email/password and Google access. Carries a safe return destination and redirects existing sessions. |
| `/auth/register` | Shared AuthForm in registration mode with name, course year, email, password confirmation and Google access. |
| `/auth/forgot-password` | Requests a Firebase reset email with a continuation URL. |
| `/auth/reset-password` | Confirms the new password and submits a session-based account update. See recovery caveat below. |
| `/onboarding` | Signed-in setup for course year, interests and goals. Saves through the onboarding endpoint. |
| `/dev/effects` | Visual test page for glass panels, shader backgrounds and liquid logo effects. |

### People and personal activity

| Route | Experience |
|---|---|
| `/students` | Search names and skills, filter by skill and team availability, open profiles and start Squad Up invitations. |
| `/students/[id]` | Shared ProfileView with student details, skills, links, follow-style connections and invitations. Owner visits also load private dashboard data. Missing profiles use the missing-page view. |
| `/profile` | Guest access prompt or owner overview and dashboard. Edit details, track completeness, connect a GitHub username, see activity, print a brag sheet, manage invitations, revisit registrations, certificates and saved projects, or sign out. |
| `/notifications` | Signed-in inbox with all/unread filters, individual and bulk read actions and preferences. |
| `/leaderboard` | Search, personal position, point rules, all-time/month/week and overall/events/projects/community/mentorship filters. Organizer visibility controls. Rankings require sign-in. |

The social connection is called a fork in the data layer. Dockers and docking represent incoming and outgoing connections. Dashboard GitHub insights use public user and recent event requests. Notification creation is distributed across feature modules, with optional email delivery through Resend.

### Events and recognition

| Route | Experience |
|---|---|
| `/noticeboard` | Standalone board of upcoming published events plus clearly labeled sample recognitions. Event links target cards in the events list. |
| `/events` | Published catalog, list/calendar switch, date selection, category labels, online/offline and campus location filters. Registration controls, team links and organizer attendance shortcuts. |
| `/events/[eventId]` | Event facts, registration, participant and invite context, team sizes, theme, prizes, rules, announcements and team registration. Team controls cover creation, invitations, share links, responses and join requests. |
| `/squad-up/[inviteId]` | Sign-in prompt or invitation review with accept/decline actions. Missing invitation handling. |
| `/events/[eventId]/attendance` | Organizer roster, search, presence changes, totals, export and certificate issuance. |
| `/verify` | Public certificate lookup with optional id query parameter for a preloaded result. |
| `/certificates/[id]` | Public certificate display and printing, or a certificate-not-found message. |

**Publication path** — Both organizer tools use event_catalog. [Noticeboard event queries](lib/db/noticeboard-events.ts) feed the landing page, home, search, board and event browser. [Event operations](lib/db/events.ts) handle participation and certificates. [Teams](lib/db/teams.ts) connects the directory, invitations, event detail and profiles. When debugging missing content, check publication and date filters before inspecting individual cards.

### Collaboration and discovery

| Route | Experience |
|---|---|
| `/community` | Questions, discussions and announcements. Compose tagged posts, expand threads, upvote, reply, accept answers, delete or report content. Legacy /forum URLs redirect here. APIs retain the forum name. |
| `/projects` | Search, technology and collaboration filters, project submission with repository and demo links, likes and bookmarks. |
| `/projects/[id]` | Project details, comments and deletion, likes, saves, collaboration requests and decisions, owner editing and deletion. |
| `/mentorship` | Mentor directory with skill filters, mentor application, booking and session management for both sides. Request, claim, review and resolve code reviews. Career topics include portfolios, internships, open source and interviews. |
| `/opportunities` | Search and filter internships, open-source programs, hackathons, fellowships, competitions and research. Bookmark and follow listings. Organizers manage standalone entries. Event-derived cards link back to events. |

### Organizer tools

| Route | Experience |
|---|---|
| `/organizer/events` | Create, edit, publish, unpublish and delete event listings. Includes image selection and compression, dates, location, capacity and hackathon fields. |
| `/admin/events` | Create events and inspect catalog statistics, registrations, team counts and attendance. Uses its own form and admin endpoint. |
| `/admin` | Team and invitation oversight, CSV team export, user profiles and role changes, certificate issuance and verification links. Uses isAdmin. |
| `/moderation` | Organizer report queue and audit history. Resolve reports, toggle content visibility, warn or suspend users. Forum reports write to both forum-specific and general report collections. |

## Findings to keep in mind

1. **Ranking scope.** [Leaderboard scoring](lib/db/leaderboard.ts) uses visible activity and excludes private attendance and mentoring sessions. A trusted aggregate would be needed to count those consistently. Reading multiple collections per ranking request may become expensive as activity grows.
2. **Check account recovery in a fresh browser.** The [callback](app/auth/callback/route.ts) sends visitors without a session to sign-in. The [password update](app/api/auth/reset-password/route.ts) requires a session token through lib/auth.ts. Confirm what the hosted Firebase action completes before the visitor returns.
3. **Some content has limited persistence.** [Suggestions and votes](lib/suggestions.ts) use browser storage. [Recognition examples](data/noticeboard.sample.ts) are static. [Connections](lib/db/forks.ts) include an in-memory fallback. Community and project reads can fall back to empty arrays, so a blank feed can also indicate a data error.
4. **Local configuration.** .env.local is ignored. Firebase uses the project defaults in lib/firebase.ts when environment overrides are absent.
5. **Regression coverage.** Run `node --test scripts/firestore.test.mjs` for isolated adapter checks. Additional end-to-end coverage should include two-student invitation acceptance, organizer check-in through certificate verification, and signed-out recovery.

## Verification scope

Static review, TypeScript, lint, production build, localhost route checks and signed-in student reads. Mocked writes do not validate deployed rules. Live organizer actions and end-to-end writes remain unverified.

## Page dependencies

These are transitive component imports, including conditional branches and type imports. Shared layout imports are listed separately. A dependency does not guarantee a visible control.

- [/admin/events](app/admin/events/page.tsx) — [PageHero](components/PageHero.tsx), [admin/AdminEventsDashboard](components/admin/AdminEventsDashboard.tsx), [noticeboard/organizer.module.css](components/noticeboard/organizer.module.css)
- [/admin](app/admin/page.tsx) — [PageHero](components/PageHero.tsx), [admin/AdminDashboard](components/admin/AdminDashboard.tsx)
- [/auth/forgot-password](app/auth/forgot-password/page.tsx) — [auth/ForgotPasswordForm](components/auth/ForgotPasswordForm.tsx)
- [/auth/register](app/auth/register/page.tsx) — [auth/AuthForm](components/auth/AuthForm.tsx)
- [/auth/reset-password](app/auth/reset-password/page.tsx) — [auth/ResetPasswordForm](components/auth/ResetPasswordForm.tsx)
- [/auth/sign-in](app/auth/sign-in/page.tsx) — [auth/AuthForm](components/auth/AuthForm.tsx)
- [/certificates/[id]](app/certificates/[id]/page.tsx) — [PrintCertificateButton](components/PrintCertificateButton.tsx)
- [/community](app/community/page.tsx) — [PageHero](components/PageHero.tsx), [CommunityView](components/CommunityView.tsx), [ui/Card](components/ui/Card.tsx), [icons](components/icons.tsx)
- [/dev/effects](app/dev/effects/page.tsx) — [effects/EffectsPreview](components/effects/EffectsPreview.tsx), [effects/GlassPanel](components/effects/GlassPanel.tsx), [effects/LiquidLogo](components/effects/LiquidLogo.tsx), [ui/LiquidLogo](components/ui/LiquidLogo.tsx), [effects/useInView](components/effects/useInView.ts), [effects/useReducedMotion](components/effects/useReducedMotion.ts), [effects/useShaderCapabilities](components/effects/useShaderCapabilities.ts), [effects/LiquidMetalLayer](components/effects/LiquidMetalLayer.tsx), [effects/ShaderBackground](components/effects/ShaderBackground.tsx), [effects/ShaderLayer](components/effects/ShaderLayer.tsx)
- [/events/[eventId]/attendance](app/events/[eventId]/attendance/page.tsx) — [AttendanceTracker](components/AttendanceTracker.tsx), [PageHero](components/PageHero.tsx)
- [/events/[eventId]](app/events/[eventId]/page.tsx) — [EventRegistrationControl](components/EventRegistrationControl.tsx), [HackathonAnnouncements](components/HackathonAnnouncements.tsx), [HackathonTeamRegistration](components/HackathonTeamRegistration.tsx), [PageHero](components/PageHero.tsx)
- [/events](app/events/page.tsx) — [PageHero](components/PageHero.tsx), [EventsBrowser](components/EventsBrowser.tsx), [Calendar](components/Calendar.tsx), [icons](components/icons.tsx), [FilterPills](components/FilterPills.tsx), [EventDateBlock](components/EventDateBlock.tsx), [ui/Tag](components/ui/Tag.tsx), [EventRegistrationControl](components/EventRegistrationControl.tsx)
- [/intro](app/intro/page.tsx) — Inline or layout-owned UI
- [/leaderboard](app/leaderboard/page.tsx) — [PageHero](components/PageHero.tsx), [LeaderboardView](components/LeaderboardView.tsx)
- [/mentorship](app/mentorship/page.tsx) — [PageHero](components/PageHero.tsx), [MentorshipView](components/MentorshipView.tsx)
- [/moderation](app/moderation/page.tsx) — [PageHero](components/PageHero.tsx), [ModerationView](components/ModerationView.tsx)
- [/noticeboard](app/noticeboard/page.tsx) — [noticeboard/Noticeboard](components/noticeboard/Noticeboard.tsx), [noticeboard/noticeboard.module.css](components/noticeboard/noticeboard.module.css)
- [/notifications](app/notifications/page.tsx) — [PageHero](components/PageHero.tsx), [NotificationsView](components/NotificationsView.tsx)
- [/onboarding](app/onboarding/page.tsx) — [PageHero](components/PageHero.tsx), [OnboardingView](components/OnboardingView.tsx)
- [/opportunities](app/opportunities/page.tsx) — [PageHero](components/PageHero.tsx), [OpportunitiesView](components/OpportunitiesView.tsx)
- [/organizer/events](app/organizer/events/page.tsx) — [PageHero](components/PageHero.tsx), [noticeboard/OrganizerEventManager](components/noticeboard/OrganizerEventManager.tsx), [noticeboard/EventImageInput](components/noticeboard/EventImageInput.tsx), [noticeboard/organizer.module.css](components/noticeboard/organizer.module.css)
- [/](app/page.tsx) — [HomeCalendar](components/HomeCalendar.tsx), [Calendar](components/Calendar.tsx), [icons](components/icons.tsx), [FilterPills](components/FilterPills.tsx), [EventDateBlock](components/EventDateBlock.tsx), [EventRegistrationControl](components/EventRegistrationControl.tsx), [TeammateCard](components/TeammateCard.tsx), [ui/Card](components/ui/Card.tsx), [ui/Tag](components/ui/Tag.tsx), [FeatureSuggestions](components/FeatureSuggestions.tsx), [ui/Button](components/ui/Button.tsx), [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx), [landing/Grain](components/landing/Grain.tsx), [landing/landing.config](components/landing/landing.config.ts), [landing/welcome.module.css](components/landing/welcome.module.css), [landing/HeroFluid](components/landing/HeroFluid.tsx), [effects/useInView](components/effects/useInView.ts), [effects/useReducedMotion](components/effects/useReducedMotion.ts), [effects/useShaderCapabilities](components/effects/useShaderCapabilities.ts), [landing/LiveClock](components/landing/LiveClock.tsx), [landing/LogoMark](components/landing/LogoMark.tsx), [landing/Nav](components/landing/Nav.tsx), [landing/ScrollEffects](components/landing/ScrollEffects.tsx), [landing/SmoothScroll](components/landing/SmoothScroll.tsx)
- [/profile](app/profile/page.tsx) — [ProfileView](components/ProfileView.tsx), [Avatar](components/Avatar.tsx), [icons](components/icons.tsx), [ui/Button](components/ui/Button.tsx), [ui/Card](components/ui/Card.tsx), [ui/Input](components/ui/Input.tsx), [DashboardTab](components/DashboardTab.tsx), [ForkButton](components/ForkButton.tsx), [DockersModal](components/DockersModal.tsx), [effects/ShaderBackground](components/effects/ShaderBackground.tsx), [effects/useInView](components/effects/useInView.ts), [effects/useReducedMotion](components/effects/useReducedMotion.ts), [effects/useShaderCapabilities](components/effects/useShaderCapabilities.ts), [effects/ShaderLayer](components/effects/ShaderLayer.tsx), [teams/SquadUpModal](components/teams/SquadUpModal.tsx), [auth/SignOutButton](components/auth/SignOutButton.tsx)
- [/projects/[id]](app/projects/[id]/page.tsx) — [ProjectDetailView](components/ProjectDetailView.tsx)
- [/projects](app/projects/page.tsx) — [PageHero](components/PageHero.tsx), [ProjectList](components/ProjectList.tsx), [ui/Card](components/ui/Card.tsx)
- [/squad-up/[inviteId]](app/squad-up/[inviteId]/page.tsx) — [PageHero](components/PageHero.tsx), [ui/Card](components/ui/Card.tsx), [teams/SquadInviteAcceptView](components/teams/SquadInviteAcceptView.tsx)
- [/students/[id]](app/students/[id]/page.tsx) — [ProfileView](components/ProfileView.tsx), [Avatar](components/Avatar.tsx), [icons](components/icons.tsx), [ui/Button](components/ui/Button.tsx), [ui/Card](components/ui/Card.tsx), [ui/Input](components/ui/Input.tsx), [DashboardTab](components/DashboardTab.tsx), [ForkButton](components/ForkButton.tsx), [DockersModal](components/DockersModal.tsx), [effects/ShaderBackground](components/effects/ShaderBackground.tsx), [effects/useInView](components/effects/useInView.ts), [effects/useReducedMotion](components/effects/useReducedMotion.ts), [effects/useShaderCapabilities](components/effects/useShaderCapabilities.ts), [effects/ShaderLayer](components/effects/ShaderLayer.tsx), [teams/SquadUpModal](components/teams/SquadUpModal.tsx)
- [/students](app/students/page.tsx) — [PageHero](components/PageHero.tsx), [StudentsBrowser](components/StudentsBrowser.tsx), [Avatar](components/Avatar.tsx), [FilterPills](components/FilterPills.tsx), [ForkButton](components/ForkButton.tsx), [ui/Button](components/ui/Button.tsx), [ui/Input](components/ui/Input.tsx), [ui/Tag](components/ui/Tag.tsx), [teams/SquadUpModal](components/teams/SquadUpModal.tsx)
- [/verify](app/verify/page.tsx) — [PageHero](components/PageHero.tsx), [CertificateVerifier](components/CertificateVerifier.tsx)
- [/welcome](app/welcome/page.tsx) — [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx), [landing/Grain](components/landing/Grain.tsx), [landing/landing.config](components/landing/landing.config.ts), [landing/welcome.module.css](components/landing/welcome.module.css), [landing/HeroFluid](components/landing/HeroFluid.tsx), [effects/useInView](components/effects/useInView.ts), [effects/useReducedMotion](components/effects/useReducedMotion.ts), [effects/useShaderCapabilities](components/effects/useShaderCapabilities.ts), [landing/LiveClock](components/landing/LiveClock.tsx), [landing/LogoMark](components/landing/LogoMark.tsx), [landing/Nav](components/landing/Nav.tsx), [landing/ScrollEffects](components/landing/ScrollEffects.tsx), [landing/SmoothScroll](components/landing/SmoothScroll.tsx)
- [app/auth/layout.tsx](app/auth/layout.tsx) — [effects/LiquidLogo](components/effects/LiquidLogo.tsx), [ui/LiquidLogo](components/ui/LiquidLogo.tsx), [effects/useInView](components/effects/useInView.ts), [effects/useReducedMotion](components/effects/useReducedMotion.ts), [effects/useShaderCapabilities](components/effects/useShaderCapabilities.ts), [effects/LiquidMetalLayer](components/effects/LiquidMetalLayer.tsx), [effects/ShaderBackground](components/effects/ShaderBackground.tsx), [effects/ShaderLayer](components/effects/ShaderLayer.tsx)
- [app/error.tsx](app/error.tsx) — [ui/Button](components/ui/Button.tsx)
- [app/layout.tsx](app/layout.tsx) — [SiteShell](components/SiteShell.tsx), [NavBar](components/NavBar.tsx), [GlobalSearchModal](components/GlobalSearchModal.tsx), [effects/GlassPanel](components/effects/GlassPanel.tsx), [IndexMenu](components/IndexMenu.tsx), [site-navigation](components/site-navigation.ts), [ThemeToggle](components/ThemeToggle.tsx), [effects/LiquidLogo](components/effects/LiquidLogo.tsx), [ui/LiquidLogo](components/ui/LiquidLogo.tsx), [effects/useInView](components/effects/useInView.ts), [effects/useReducedMotion](components/effects/useReducedMotion.ts), [effects/useShaderCapabilities](components/effects/useShaderCapabilities.ts), [effects/LiquidMetalLayer](components/effects/LiquidMetalLayer.tsx), [SiteFooter](components/SiteFooter.tsx), [SiteRail](components/SiteRail.tsx), [GlobalMotion](components/GlobalMotion.tsx), [auth/AuthSessionSync](components/auth/AuthSessionSync.tsx), [ui/SvgDefs](components/ui/SvgDefs.tsx), [intro/IntroScreen](components/intro/IntroScreen.tsx)
- [app/loading.tsx](app/loading.tsx) — Inline or layout-owned UI
- [app/not-found.tsx](app/not-found.tsx) — Inline or layout-owned UI
- [app/template.tsx](app/template.tsx) — Inline or layout-owned UI

## Component directory

Direct importers include other components. Client marks an explicit use-client directive. Other modules may also run inside a client tree.

| File | Boundary or format | Imported by |
|---|---|---|
| [AttendanceTracker](components/AttendanceTracker.tsx) | Client | [app/events/[eventId]/attendance/page](app/events/[eventId]/attendance/page.tsx) |
| [Avatar](components/Avatar.tsx) | tsx | [DockersModal](components/DockersModal.tsx), [ProfileView](components/ProfileView.tsx), [StudentsBrowser](components/StudentsBrowser.tsx), [teams/SquadUpModal](components/teams/SquadUpModal.tsx) |
| [Calendar](components/Calendar.tsx) | Client | [EventsBrowser](components/EventsBrowser.tsx), [HomeCalendar](components/HomeCalendar.tsx) |
| [CertificateVerifier](components/CertificateVerifier.tsx) | Client | [app/verify/page](app/verify/page.tsx) |
| [CommunityView](components/CommunityView.tsx) | Client | [app/community/page](app/community/page.tsx) |
| [DashboardTab](components/DashboardTab.tsx) | Client | [ProfileView](components/ProfileView.tsx) |
| [DockersModal](components/DockersModal.tsx) | Client | [ProfileView](components/ProfileView.tsx) |
| [EventDateBlock](components/EventDateBlock.tsx) | tsx | [EventsBrowser](components/EventsBrowser.tsx), [HomeCalendar](components/HomeCalendar.tsx) |
| [EventRegistrationControl](components/EventRegistrationControl.tsx) | Client | [app/events/[eventId]/page](app/events/[eventId]/page.tsx), [EventsBrowser](components/EventsBrowser.tsx), [HomeCalendar](components/HomeCalendar.tsx) |
| [EventsBrowser](components/EventsBrowser.tsx) | Client | [app/events/page](app/events/page.tsx) |
| [FeatureSuggestions](components/FeatureSuggestions.tsx) | Client | [app/page](app/page.tsx) |
| [FilterPills](components/FilterPills.tsx) | Client | [EventsBrowser](components/EventsBrowser.tsx), [HomeCalendar](components/HomeCalendar.tsx), [StudentsBrowser](components/StudentsBrowser.tsx) |
| [ForkButton](components/ForkButton.tsx) | Client | [ProfileView](components/ProfileView.tsx), [StudentsBrowser](components/StudentsBrowser.tsx) |
| [GlobalMotion](components/GlobalMotion.tsx) | Client | [SiteShell](components/SiteShell.tsx) |
| [GlobalSearchModal](components/GlobalSearchModal.tsx) | Client | [NavBar](components/NavBar.tsx) |
| [HackathonAnnouncements](components/HackathonAnnouncements.tsx) | Client | [app/events/[eventId]/page](app/events/[eventId]/page.tsx) |
| [HackathonTeamRegistration](components/HackathonTeamRegistration.tsx) | Client | [app/events/[eventId]/page](app/events/[eventId]/page.tsx) |
| [HomeCalendar](components/HomeCalendar.tsx) | Client | [app/page](app/page.tsx) |
| [IndexMenu](components/IndexMenu.tsx) | Client | [NavBar](components/NavBar.tsx) |
| [LeaderboardView](components/LeaderboardView.tsx) | Client | [app/leaderboard/page](app/leaderboard/page.tsx) |
| [MentorshipView](components/MentorshipView.tsx) | Client | [app/mentorship/page](app/mentorship/page.tsx) |
| [ModerationView](components/ModerationView.tsx) | Client | [app/moderation/page](app/moderation/page.tsx) |
| [NavBar](components/NavBar.tsx) | Client | [SiteShell](components/SiteShell.tsx) |
| [NotificationsView](components/NotificationsView.tsx) | Client | [app/notifications/page](app/notifications/page.tsx) |
| [OnboardingView](components/OnboardingView.tsx) | Client | [app/onboarding/page](app/onboarding/page.tsx) |
| [OpportunitiesView](components/OpportunitiesView.tsx) | Client | [app/opportunities/page](app/opportunities/page.tsx) |
| [PageHero](components/PageHero.tsx) | tsx | [app/admin/events/page](app/admin/events/page.tsx), [app/admin/page](app/admin/page.tsx), [app/community/page](app/community/page.tsx), [app/events/[eventId]/attendance/page](app/events/[eventId]/attendance/page.tsx), [app/events/[eventId]/page](app/events/[eventId]/page.tsx), [app/events/page](app/events/page.tsx), [app/leaderboard/page](app/leaderboard/page.tsx), [app/mentorship/page](app/mentorship/page.tsx), [app/moderation/page](app/moderation/page.tsx), [app/notifications/page](app/notifications/page.tsx), [app/onboarding/page](app/onboarding/page.tsx), [app/opportunities/page](app/opportunities/page.tsx), [app/organizer/events/page](app/organizer/events/page.tsx), [app/projects/page](app/projects/page.tsx), [app/squad-up/[inviteId]/page](app/squad-up/[inviteId]/page.tsx), [app/students/page](app/students/page.tsx), [app/verify/page](app/verify/page.tsx) |
| [PrintCertificateButton](components/PrintCertificateButton.tsx) | Client | [app/certificates/[id]/page](app/certificates/[id]/page.tsx) |
| [ProfileView](components/ProfileView.tsx) | Client | [app/profile/page](app/profile/page.tsx), [app/students/[id]/page](app/students/[id]/page.tsx) |
| [ProjectDetailView](components/ProjectDetailView.tsx) | Client | [app/projects/[id]/page](app/projects/[id]/page.tsx) |
| [ProjectList](components/ProjectList.tsx) | Client | [app/projects/page](app/projects/page.tsx) |
| [SiteFooter](components/SiteFooter.tsx) | tsx | [SiteShell](components/SiteShell.tsx) |
| [SiteRail](components/SiteRail.tsx) | Client | [SiteShell](components/SiteShell.tsx) |
| [SiteShell](components/SiteShell.tsx) | Client | [app/layout](app/layout.tsx) |
| [StudentsBrowser](components/StudentsBrowser.tsx) | Client | [app/students/page](app/students/page.tsx) |
| [TeammateCard](components/TeammateCard.tsx) | tsx | [app/page](app/page.tsx) |
| [ThemeToggle](components/ThemeToggle.tsx) | Client | [NavBar](components/NavBar.tsx) |
| [admin/AdminDashboard](components/admin/AdminDashboard.tsx) | Client | [app/admin/page](app/admin/page.tsx) |
| [admin/AdminEventsDashboard](components/admin/AdminEventsDashboard.tsx) | Client | [app/admin/events/page](app/admin/events/page.tsx) |
| [auth/AuthForm](components/auth/AuthForm.tsx) | Client | [app/auth/register/page](app/auth/register/page.tsx), [app/auth/sign-in/page](app/auth/sign-in/page.tsx) |
| [auth/AuthSessionSync](components/auth/AuthSessionSync.tsx) | Client | [SiteShell](components/SiteShell.tsx) |
| [auth/ForgotPasswordForm](components/auth/ForgotPasswordForm.tsx) | Client | [app/auth/forgot-password/page](app/auth/forgot-password/page.tsx) |
| [auth/ResetPasswordForm](components/auth/ResetPasswordForm.tsx) | Client | [app/auth/reset-password/page](app/auth/reset-password/page.tsx) |
| [auth/SignOutButton](components/auth/SignOutButton.tsx) | Client | [app/profile/page](app/profile/page.tsx) |
| [effects/EffectsPreview](components/effects/EffectsPreview.tsx) | Client | [app/dev/effects/page](app/dev/effects/page.tsx) |
| [effects/GlassPanel](components/effects/GlassPanel.tsx) | tsx | [GlobalSearchModal](components/GlobalSearchModal.tsx), [NavBar](components/NavBar.tsx), [effects/EffectsPreview](components/effects/EffectsPreview.tsx) |
| [effects/LiquidLogo](components/effects/LiquidLogo.tsx) | Client | [app/auth/layout](app/auth/layout.tsx), [NavBar](components/NavBar.tsx), [effects/EffectsPreview](components/effects/EffectsPreview.tsx) |
| [effects/LiquidMetalLayer](components/effects/LiquidMetalLayer.tsx) | Client | [effects/LiquidLogo](components/effects/LiquidLogo.tsx) |
| [effects/ShaderBackground](components/effects/ShaderBackground.tsx) | Client | [app/auth/layout](app/auth/layout.tsx), [ProfileView](components/ProfileView.tsx), [effects/EffectsPreview](components/effects/EffectsPreview.tsx) |
| [effects/ShaderLayer](components/effects/ShaderLayer.tsx) | Client | [effects/ShaderBackground](components/effects/ShaderBackground.tsx) |
| [effects/useInView](components/effects/useInView.ts) | Client | [effects/LiquidLogo](components/effects/LiquidLogo.tsx), [effects/ShaderBackground](components/effects/ShaderBackground.tsx), [landing/HeroFluid](components/landing/HeroFluid.tsx) |
| [effects/useReducedMotion](components/effects/useReducedMotion.ts) | Client | [effects/LiquidLogo](components/effects/LiquidLogo.tsx), [effects/ShaderBackground](components/effects/ShaderBackground.tsx), [landing/HeroFluid](components/landing/HeroFluid.tsx) |
| [effects/useShaderCapabilities](components/effects/useShaderCapabilities.ts) | Client | [effects/LiquidLogo](components/effects/LiquidLogo.tsx), [effects/ShaderBackground](components/effects/ShaderBackground.tsx), [landing/HeroFluid](components/landing/HeroFluid.tsx) |
| [icons](components/icons.tsx) | tsx | [Calendar](components/Calendar.tsx), [CommunityView](components/CommunityView.tsx), [ProfileView](components/ProfileView.tsx) |
| [intro/IntroScreen](components/intro/IntroScreen.tsx) | Client | [app/layout](app/layout.tsx) |
| [landing/Grain](components/landing/Grain.tsx) | tsx | [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx) |
| [landing/HeroFluid](components/landing/HeroFluid.tsx) | Client | [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx) |
| [landing/LiveClock](components/landing/LiveClock.tsx) | Client | [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx) |
| [landing/LogoMark](components/landing/LogoMark.tsx) | tsx | [landing/Nav](components/landing/Nav.tsx), [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx) |
| [landing/Nav](components/landing/Nav.tsx) | Client | [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx) |
| [landing/ScrollEffects](components/landing/ScrollEffects.tsx) | Client | [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx) |
| [landing/SmoothScroll](components/landing/SmoothScroll.tsx) | Client | [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx) |
| [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx) | tsx | [app/page](app/page.tsx), [app/welcome/page](app/welcome/page.tsx) |
| [landing/landing.config](components/landing/landing.config.ts) | ts | [landing/Grain](components/landing/Grain.tsx), [landing/HeroFluid](components/landing/HeroFluid.tsx), [landing/LiveClock](components/landing/LiveClock.tsx), [landing/ScrollEffects](components/landing/ScrollEffects.tsx), [landing/SmoothScroll](components/landing/SmoothScroll.tsx) |
| [landing/welcome.module.css](components/landing/welcome.module.css) | css | [landing/Grain](components/landing/Grain.tsx), [landing/HeroFluid](components/landing/HeroFluid.tsx), [landing/LiveClock](components/landing/LiveClock.tsx), [landing/LogoMark](components/landing/LogoMark.tsx), [landing/Nav](components/landing/Nav.tsx), [landing/WelcomeExperience](components/landing/WelcomeExperience.tsx) |
| [noticeboard/EventImageInput](components/noticeboard/EventImageInput.tsx) | Client | [noticeboard/OrganizerEventManager](components/noticeboard/OrganizerEventManager.tsx) |
| [noticeboard/Noticeboard](components/noticeboard/Noticeboard.tsx) | tsx | [app/noticeboard/page](app/noticeboard/page.tsx) |
| [noticeboard/OrganizerEventManager](components/noticeboard/OrganizerEventManager.tsx) | Client | [app/organizer/events/page](app/organizer/events/page.tsx) |
| [noticeboard/noticeboard.module.css](components/noticeboard/noticeboard.module.css) | css | [noticeboard/Noticeboard](components/noticeboard/Noticeboard.tsx) |
| [noticeboard/organizer.module.css](components/noticeboard/organizer.module.css) | css | [admin/AdminEventsDashboard](components/admin/AdminEventsDashboard.tsx), [noticeboard/OrganizerEventManager](components/noticeboard/OrganizerEventManager.tsx) |
| [site-navigation](components/site-navigation.ts) | ts | [IndexMenu](components/IndexMenu.tsx), [SiteRail](components/SiteRail.tsx) |
| [teams/SquadInviteAcceptView](components/teams/SquadInviteAcceptView.tsx) | Client | [app/squad-up/[inviteId]/page](app/squad-up/[inviteId]/page.tsx) |
| [teams/SquadUpModal](components/teams/SquadUpModal.tsx) | Client | [ProfileView](components/ProfileView.tsx), [StudentsBrowser](components/StudentsBrowser.tsx) |
| [ui/Button](components/ui/Button.tsx) | tsx | [app/error](app/error.tsx), [FeatureSuggestions](components/FeatureSuggestions.tsx), [ForkButton](components/ForkButton.tsx), [ProfileView](components/ProfileView.tsx), [StudentsBrowser](components/StudentsBrowser.tsx) |
| [ui/Card](components/ui/Card.tsx) | tsx | [app/page](app/page.tsx), [app/profile/page](app/profile/page.tsx), [app/squad-up/[inviteId]/page](app/squad-up/[inviteId]/page.tsx), [CommunityView](components/CommunityView.tsx), [FeatureSuggestions](components/FeatureSuggestions.tsx), [ProfileView](components/ProfileView.tsx), [ProjectList](components/ProjectList.tsx) |
| [ui/Input](components/ui/Input.tsx) | tsx | [ProfileView](components/ProfileView.tsx), [StudentsBrowser](components/StudentsBrowser.tsx) |
| [ui/LiquidLogo](components/ui/LiquidLogo.tsx) | tsx | [effects/LiquidLogo](components/effects/LiquidLogo.tsx) |
| [ui/SvgDefs](components/ui/SvgDefs.tsx) | tsx | [SiteShell](components/SiteShell.tsx) |
| [ui/Tag](components/ui/Tag.tsx) | tsx | [app/page](app/page.tsx), [EventsBrowser](components/EventsBrowser.tsx), [StudentsBrowser](components/StudentsBrowser.tsx) |

## HTTP handlers

Follow each link for validation and authorization. The last column shows direct library imports, including types.

| Path | Methods | Libraries |
|---|---|---|
| [/api/admin/certificates](app/api/admin/certificates/route.ts) | GET, POST | [lib/auth](lib/auth.ts), [lib/db/client](lib/db/client.ts), [lib/db/notifications](lib/db/notifications.ts) |
| [/api/admin/events](app/api/admin/events/route.ts) | GET, POST, PATCH, DELETE | [lib/db/client](lib/db/client.ts), [lib/db/admin-events](lib/db/admin-events.ts), [lib/auth](lib/auth.ts) |
| [/api/admin/seed-firestore](app/api/admin/seed-firestore/route.ts) | POST | [lib/auth](lib/auth.ts), [lib/db/firestore-rest](lib/db/firestore-rest.ts) |
| [/api/admin/teams](app/api/admin/teams/route.ts) | GET | [lib/auth](lib/auth.ts), [lib/db/teams](lib/db/teams.ts), [lib/db/client](lib/db/client.ts) |
| [/api/admin/users/profile](app/api/admin/users/profile/route.ts) | POST | [lib/auth](lib/auth.ts), [lib/db/client](lib/db/client.ts), [lib/db/notifications](lib/db/notifications.ts) |
| [/api/admin/users/role](app/api/admin/users/role/route.ts) | POST | [lib/auth](lib/auth.ts), [lib/db/client](lib/db/client.ts), [lib/db/notifications](lib/db/notifications.ts) |
| [/api/auth/forgot-password](app/api/auth/forgot-password/route.ts) | POST | [lib/auth](lib/auth.ts), [lib/validation](lib/validation.ts) |
| [/api/auth/register](app/api/auth/register/route.ts) | POST | [lib/auth](lib/auth.ts), [lib/validation](lib/validation.ts) |
| [/api/auth/reset-password](app/api/auth/reset-password/route.ts) | POST | [lib/auth](lib/auth.ts) |
| [/api/auth/session](app/api/auth/session/route.ts) | POST, DELETE | [lib/auth](lib/auth.ts) |
| [/api/auth/sign-in](app/api/auth/sign-in/route.ts) | POST | [lib/auth](lib/auth.ts), [lib/validation](lib/validation.ts) |
| [/api/auth/sign-out](app/api/auth/sign-out/route.ts) | POST | [lib/auth](lib/auth.ts) |
| [/api/certificates/verify](app/api/certificates/verify/route.ts) | GET | [lib/db/events](lib/db/events.ts) |
| [/api/events/[eventId]/announcements](app/api/events/[eventId]/announcements/route.ts) | POST | [lib/db/events](lib/db/events.ts), [lib/validation](lib/validation.ts) |
| [/api/events/[eventId]/attendance/export](app/api/events/[eventId]/attendance/export/route.ts) | GET | [lib/db/events](lib/db/events.ts) |
| [/api/events/[eventId]/attendance](app/api/events/[eventId]/attendance/route.ts) | GET, POST | [lib/db/events](lib/db/events.ts) |
| [/api/events/[eventId]/certificates](app/api/events/[eventId]/certificates/route.ts) | POST | [lib/db/events](lib/db/events.ts) |
| [/api/events/[eventId]/registration](app/api/events/[eventId]/registration/route.ts) | POST, DELETE | [lib/db/events](lib/db/events.ts) |
| [/api/events/[eventId]/teams](app/api/events/[eventId]/teams/route.ts) | POST | [lib/db/events](lib/db/events.ts) |
| [/api/events/my-registrations](app/api/events/my-registrations/route.ts) | GET | [lib/auth](lib/auth.ts), [lib/db/events](lib/db/events.ts) |
| [/api/forum/answers/[id]](app/api/forum/answers/[id]/route.ts) | DELETE, PATCH | [lib/api-errors](lib/api-errors.ts), [lib/db/community](lib/db/community.ts) |
| [/api/forum/answers](app/api/forum/answers/route.ts) | POST | [lib/api-errors](lib/api-errors.ts), [lib/db/community](lib/db/community.ts) |
| [/api/forum/posts/[id]](app/api/forum/posts/[id]/route.ts) | GET, DELETE | [lib/api-errors](lib/api-errors.ts), [lib/db/community](lib/db/community.ts) |
| [/api/forum/posts](app/api/forum/posts/route.ts) | GET, POST | [lib/api-errors](lib/api-errors.ts), [lib/db/community](lib/db/community.ts) |
| [/api/forum/report](app/api/forum/report/route.ts) | POST | [lib/api-errors](lib/api-errors.ts), [lib/db/community](lib/db/community.ts) |
| [/api/forum/vote](app/api/forum/vote/route.ts) | POST | [lib/api-errors](lib/api-errors.ts), [lib/db/community](lib/db/community.ts) |
| [/api/leaderboard/hide](app/api/leaderboard/hide/route.ts) | POST | [lib/db/leaderboard](lib/db/leaderboard.ts) |
| [/api/leaderboard](app/api/leaderboard/route.ts) | GET | [lib/auth](lib/auth.ts), [lib/db/leaderboard](lib/db/leaderboard.ts), [lib/types](lib/types.ts) |
| [/api/mentorship/apply](app/api/mentorship/apply/route.ts) | POST | [lib/db/mentorship](lib/db/mentorship.ts) |
| [/api/mentorship/reviews/[id]](app/api/mentorship/reviews/[id]/route.ts) | PATCH | [lib/api-errors](lib/api-errors.ts), [lib/db/mentorship](lib/db/mentorship.ts) |
| [/api/mentorship/reviews](app/api/mentorship/reviews/route.ts) | GET, POST | [lib/db/mentorship](lib/db/mentorship.ts) |
| [/api/mentorship/sessions/[id]](app/api/mentorship/sessions/[id]/route.ts) | PATCH | [lib/api-errors](lib/api-errors.ts), [lib/db/mentorship](lib/db/mentorship.ts) |
| [/api/mentorship/sessions](app/api/mentorship/sessions/route.ts) | GET, POST | [lib/db/mentorship](lib/db/mentorship.ts) |
| [/api/moderation/action](app/api/moderation/action/route.ts) | GET, POST | [lib/db/moderation](lib/db/moderation.ts) |
| [/api/moderation/reports](app/api/moderation/reports/route.ts) | GET, POST, PATCH | [lib/db/moderation](lib/db/moderation.ts), [lib/types](lib/types.ts) |
| [/api/notifications/preferences](app/api/notifications/preferences/route.ts) | GET, POST | [lib/db/notifications](lib/db/notifications.ts) |
| [/api/notifications](app/api/notifications/route.ts) | GET, POST | [lib/db/notifications](lib/db/notifications.ts) |
| [/api/opportunities/[id]/bookmark](app/api/opportunities/[id]/bookmark/route.ts) | POST | [lib/db/opportunities](lib/db/opportunities.ts) |
| [/api/opportunities/[id]](app/api/opportunities/[id]/route.ts) | PATCH, DELETE | [lib/db/opportunities](lib/db/opportunities.ts) |
| [/api/opportunities](app/api/opportunities/route.ts) | GET, POST | [lib/db/opportunities](lib/db/opportunities.ts) |
| [/api/organizer/events/[eventId]](app/api/organizer/events/[eventId]/route.ts) | PATCH, DELETE | [lib/db/noticeboard-events](lib/db/noticeboard-events.ts) |
| [/api/organizer/events](app/api/organizer/events/route.ts) | POST | [lib/db/noticeboard-events](lib/db/noticeboard-events.ts) |
| [/api/profile/onboarding](app/api/profile/onboarding/route.ts) | POST | [lib/auth](lib/auth.ts), [lib/db/firestore-rest](lib/db/firestore-rest.ts) |
| [/api/profile/update](app/api/profile/update/route.ts) | POST | [lib/db/dashboard](lib/db/dashboard.ts) |
| [/api/projects/[id]/bookmark](app/api/projects/[id]/bookmark/route.ts) | POST | [lib/db/projects](lib/db/projects.ts) |
| [/api/projects/[id]/collaborate](app/api/projects/[id]/collaborate/route.ts) | POST, PATCH | [lib/api-errors](lib/api-errors.ts), [lib/db/projects](lib/db/projects.ts) |
| [/api/projects/[id]/comments](app/api/projects/[id]/comments/route.ts) | POST, DELETE | [lib/api-errors](lib/api-errors.ts), [lib/db/projects](lib/db/projects.ts) |
| [/api/projects/[id]/like](app/api/projects/[id]/like/route.ts) | POST | [lib/db/projects](lib/db/projects.ts) |
| [/api/projects/[id]](app/api/projects/[id]/route.ts) | GET, PUT, DELETE | [lib/api-errors](lib/api-errors.ts), [lib/db/projects](lib/db/projects.ts) |
| [/api/projects](app/api/projects/route.ts) | GET, POST | [lib/db/projects](lib/db/projects.ts) |
| [/api/search](app/api/search/route.ts) | GET | [lib/db/search](lib/db/search.ts) |
| [/api/students/[id]/dockers](app/api/students/[id]/dockers/route.ts) | GET | [lib/db/forks](lib/db/forks.ts) |
| [/api/students/[id]/docking](app/api/students/[id]/docking/route.ts) | GET | [lib/db/forks](lib/db/forks.ts) |
| [/api/students/[id]/fork](app/api/students/[id]/fork/route.ts) | GET, POST, DELETE | [lib/db/forks](lib/db/forks.ts), [lib/auth](lib/auth.ts) |
| [/api/teams/invite/[id]](app/api/teams/invite/[id]/route.ts) | GET, POST | [lib/auth](lib/auth.ts), [lib/db/teams](lib/db/teams.ts) |
| [/api/teams/invite](app/api/teams/invite/route.ts) | GET, POST | [lib/auth](lib/auth.ts), [lib/db/teams](lib/db/teams.ts) |
| [/api/teams/join-request](app/api/teams/join-request/route.ts) | POST | [lib/auth](lib/auth.ts), [lib/db/teams](lib/db/teams.ts) |
| [/auth/callback](app/auth/callback/route.ts) | GET | [lib/auth](lib/auth.ts) |

## Library directory

Direct local dependencies and literal collection names passed to .from(). Dynamic lookups and REST calls are outside this column.

| Module | Imports | Collections |
|---|---|---|
| [lib/api-errors](lib/api-errors.ts) |  |  |
| [lib/auth-client](lib/auth-client.ts) | [lib/firebase](lib/firebase.ts), [lib/auth-types](lib/auth-types.ts) |  |
| [lib/auth-types](lib/auth-types.ts) |  |  |
| [lib/auth](lib/auth.ts) | [lib/firebase](lib/firebase.ts), [lib/auth-types](lib/auth-types.ts), [lib/db/firestore-rest](lib/db/firestore-rest.ts) |  |
| [lib/colors](lib/colors.ts) | [lib/types](lib/types.ts) |  |
| [lib/data](lib/data.ts) | [lib/types](lib/types.ts) |  |
| [lib/dates](lib/dates.ts) | [lib/types](lib/types.ts) |  |
| [lib/db/admin-events](lib/db/admin-events.ts) | [lib/types](lib/types.ts), [lib/db/client](lib/db/client.ts) | event_catalog, event_registrations, event_teams, event_attendance, profiles |
| [lib/db/client](lib/db/client.ts) | [lib/db/database.types](lib/db/database.types.ts), [lib/auth](lib/auth.ts), [lib/db/firestore-rest](lib/db/firestore-rest.ts) |  |
| [lib/db/community](lib/db/community.ts) | [lib/db/client](lib/db/client.ts), [lib/auth](lib/auth.ts), [lib/db/moderation](lib/db/moderation.ts), [lib/db/notifications](lib/db/notifications.ts), [lib/types](lib/types.ts), [lib/types](lib/types.ts) | forum_posts, profiles, forum_answers, forum_upvotes, forum_reports, reports |
| [lib/db/dashboard](lib/db/dashboard.ts) | [lib/db/client](lib/db/client.ts), [lib/auth](lib/auth.ts), [lib/db/leaderboard](lib/db/leaderboard.ts), [lib/types](lib/types.ts) | projects, event_registrations, event_attendance, event_certificates, forum_answers, forum_posts, mentor_profiles, mentorship_sessions, profiles |
| [lib/db/database.types](lib/db/database.types.ts) |  |  |
| [lib/db/events](lib/db/events.ts) | [lib/auth](lib/auth.ts), [lib/db/database.types](lib/db/database.types.ts), [lib/db/client](lib/db/client.ts), [lib/types](lib/types.ts), [lib/db/notifications](lib/db/notifications.ts) | event_catalog, event_team_members, event_teams, event_registrations, event_announcements, profiles, event_attendance, event_certificates |
| [lib/db/firestore-rest](lib/db/firestore-rest.ts) | [lib/firebase](lib/firebase.ts) |  |
| [lib/db/forks](lib/db/forks.ts) | [lib/db/client](lib/db/client.ts), [lib/auth](lib/auth.ts) | user_forks, profiles |
| [lib/db/leaderboard](lib/db/leaderboard.ts) | [lib/db/client](lib/db/client.ts), [lib/auth](lib/auth.ts), [lib/types](lib/types.ts), [lib/db/database.types](lib/db/database.types.ts) | point_rules, profiles |
| [lib/db/mentorship](lib/db/mentorship.ts) | [lib/db/client](lib/db/client.ts), [lib/auth](lib/auth.ts), [lib/db/notifications](lib/db/notifications.ts), [lib/types](lib/types.ts) | mentor_profiles, profiles, mentorship_sessions, code_reviews |
| [lib/db/moderation](lib/db/moderation.ts) | [lib/db/client](lib/db/client.ts), [lib/auth](lib/auth.ts), [lib/db/notifications](lib/db/notifications.ts), [lib/types](lib/types.ts) | reports, forum_posts, forum_answers, projects, project_comments, profiles, moderation_logs |
| [lib/db/noticeboard-events](lib/db/noticeboard-events.ts) | [lib/db/database.types](lib/db/database.types.ts), [lib/auth](lib/auth.ts), [lib/db/client](lib/db/client.ts), [lib/dates](lib/dates.ts), [lib/types](lib/types.ts) | event_catalog |
| [lib/db/notifications](lib/db/notifications.ts) | [lib/db/client](lib/db/client.ts), [lib/auth](lib/auth.ts), [lib/types](lib/types.ts) | notifications, notification_preferences, profiles |
| [lib/db/opportunities](lib/db/opportunities.ts) | [lib/db/client](lib/db/client.ts), [lib/auth](lib/auth.ts), [lib/db/noticeboard-events](lib/db/noticeboard-events.ts), [lib/types](lib/types.ts), [lib/db/database.types](lib/db/database.types.ts) | opportunities, opportunity_bookmarks |
| [lib/db/projects](lib/db/projects.ts) | [lib/db/client](lib/db/client.ts), [lib/auth](lib/auth.ts), [lib/db/moderation](lib/db/moderation.ts), [lib/db/notifications](lib/db/notifications.ts), [lib/types](lib/types.ts), [lib/db/database.types](lib/db/database.types.ts) | projects, profiles, project_likes, project_bookmarks, project_comments, project_collaborations |
| [lib/db/search](lib/db/search.ts) | [lib/db/client](lib/db/client.ts), [lib/db/noticeboard-events](lib/db/noticeboard-events.ts), [lib/types](lib/types.ts) | projects, forum_posts, opportunities, profiles |
| [lib/db/teams](lib/db/teams.ts) | [lib/db/client](lib/db/client.ts), [lib/auth](lib/auth.ts), [lib/db/events](lib/db/events.ts), [lib/types](lib/types.ts), [lib/db/database.types](lib/db/database.types.ts) | event_registrations, event_team_members, team_invitations, event_teams, notifications, profiles, event_catalog |
| [lib/firebase](lib/firebase.ts) |  |  |
| [lib/gsap](lib/gsap.ts) | [lib/gsap](lib/gsap.ts) |  |
| [lib/suggestions](lib/suggestions.ts) | [lib/dates](lib/dates.ts) |  |
| [lib/types](lib/types.ts) |  |  |
| [lib/validation](lib/validation.ts) |  |  |
