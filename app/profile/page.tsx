import Link from 'next/link';
import ProfileView from '@/components/ProfileView';
import SignOutButton from '@/components/auth/SignOutButton';
import PageHero from '@/components/PageHero';
import { getCurrentUser } from '@/lib/auth';
import type { Student } from '@/lib/types';
import { getMyEventRegistrations, getMyCertificates, type MyEventRegistration, type UserCertificate } from '@/lib/db/events';
import { getMyBookmarkedProjects } from '@/lib/db/projects';
import { getMyTeamInvitations } from '@/lib/db/teams';
import { getUserDashboardData, type DashboardStats } from '@/lib/db/dashboard';
import type { Project, TeamInvitation } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your profile · CampusHub · UGSOT' };

export default async function MyProfilePage() {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return (
      <main className="container page profile-page">
        <PageHero
          tag="Your CampusHub profile"
          before="Your student "
          highlight="profile"
          sub="Show your skills, find teammates and share your work with the campus community."
          action={
            <div className="btn-row">
              <Link href="/auth/sign-in?next=/profile" className="btn btn--primary">Sign in</Link>
              <Link href="/auth/register?next=/profile" className="btn btn--outline">Create account</Link>
            </div>
          }
        />
        <Link href="/students" className="back-link">← All students</Link>
      </main>
    );
  }

  const handle = currentUser.email.split('@')[0];
  const profileData: Student = {
    id: currentUser.id,
    name: currentUser.name || handle,
    handle,
    branch: currentUser.courseYear ? currentUser.courseYear.split(' ')[0] : 'CSE',
    year: currentUser.courseYear || '3rd year',
    bio: currentUser.bio || '',
    skills: currentUser.skills && currentUser.skills.length > 0 ? currentUser.skills : [],
    lookingForTeam: currentUser.lookingForTeam ?? true,
    links: {
      linkedin: '',
      github: currentUser.githubUsername ? `github.com/${currentUser.githubUsername}` : '',
      x: '',
      portfolio: '',
    },
    achievements: [],
    going: [],
    profileCompleteness: 60,
  };

  let registrations: MyEventRegistration[] = [];
  let registrationsError = '';
  try {
    registrations = await getMyEventRegistrations();
  } catch (error) {
    console.error('Unable to load the profile event registrations.', error);
    registrationsError = 'Your registrations are temporarily unavailable.';
  }

  let certificates: UserCertificate[] = [];
  try {
    certificates = await getMyCertificates();
  } catch (error) {
    console.error('Unable to load certificates:', error);
  }

  let bookmarkedProjects: Project[] = [];
  try {
    bookmarkedProjects = await getMyBookmarkedProjects();
  } catch (error) {
    console.error('Unable to load bookmarks:', error);
  }

  let dashboardStats: DashboardStats | undefined;
  try {
    dashboardStats = await getUserDashboardData(currentUser.id, currentUser.githubUsername);
  } catch (error) {
    console.error('Unable to load dashboard stats:', error);
  }

  let initialInvitations: { received: TeamInvitation[]; sent: TeamInvitation[] } = { received: [], sent: [] };
  try {
    initialInvitations = await getMyTeamInvitations();
  } catch (error) {
    console.error('Unable to load team invitations:', error);
  }

  return (
    <main className="container page profile-page">
      <div className="profile-page__heading" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
        <div>
          <Link href="/students" className="back-link">← All students</Link>
          <p className="eyebrow" style={{ marginTop: 8 }}>Your CampusHub profile</p>
          <p className="section-title">Student profile</p>
          <p className="profile-page__note">Showcase what you’re building, manage your squad invites, and connect with peers.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 8 }}>
          <SignOutButton />
        </div>
      </div>
      <ProfileView
        student={profileData}
        isOwn
        currentUserEmail={currentUser.email}
        registrations={registrations}
        registrationsError={registrationsError}
        certificates={certificates}
        bookmarkedProjects={bookmarkedProjects}
        dashboardStats={dashboardStats}
        initialGithubUsername={currentUser.githubUsername}
        initialInvitations={initialInvitations}
      />
    </main>
  );
}
