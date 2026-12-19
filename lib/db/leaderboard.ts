import 'server-only';
import { createDbClient, isFirestoreConfigured } from '@/lib/db/client';
import { getCurrentUser } from '@/lib/auth';
import type {
  LeaderboardEntry,
  LeaderboardTimeFilter,
  LeaderboardCategoryFilter,
  UserLeaderboardPosition,
} from '@/lib/types';
import { cache } from 'react';

export interface PointRuleItem {
  actionKey: string;
  points: number;
  category: 'events' | 'projects' | 'forum' | 'mentorship';
  description: string;
}

export const DEFAULT_POINT_RULES: PointRuleItem[] = [
  { actionKey: 'event_registered', points: 2, category: 'events', description: 'Registered for a campus event' },
  { actionKey: 'event_attended', points: 10, category: 'events', description: 'Attended an event (marked present)' },
  { actionKey: 'certificate_earned', points: 5, category: 'events', description: 'Official event completion certificate earned' },
  { actionKey: 'hackathon_team', points: 8, category: 'events', description: 'Created or joined a hackathon team' },
  { actionKey: 'project_posted', points: 15, category: 'projects', description: 'Published a student project in the showcase' },
  { actionKey: 'project_like_received', points: 1, category: 'projects', description: 'Like received on your project (max 20 per project, no self-likes)' },
  { actionKey: 'project_comment_received', points: 1, category: 'projects', description: 'Comment received on your project (max 20 per project, no self-comments)' },
  { actionKey: 'forum_question_posted', points: 2, category: 'forum', description: 'Posted a technical question in the community' },
  { actionKey: 'forum_answer_posted', points: 5, category: 'forum', description: 'Posted an answer or response to a question' },
  { actionKey: 'forum_answer_accepted', points: 15, category: 'forum', description: 'Answer verified and accepted by question author (no self-accepts)' },
  { actionKey: 'forum_upvote_received', points: 1, category: 'forum', description: 'Upvote received on a community post or answer (max 20 per item, no self-upvotes)' },
  { actionKey: 'mentorship_mentor_completed', points: 10, category: 'mentorship', description: 'Completed a 1:1 mentorship session as a mentor' },
  { actionKey: 'mentorship_mentee_completed', points: 3, category: 'mentorship', description: 'Completed a 1:1 mentorship session as a mentee' },
  { actionKey: 'code_review_completed', points: 8, category: 'mentorship', description: 'Provided constructive review on submitted code' },
];

// Only score sources readable by every signed-in student. Private attendance and
// session records need a trusted aggregate before they can count campus-wide.
const loadRankings = cache(async (time: LeaderboardTimeFilter, category: LeaderboardCategoryFilter) => {
  if (!await getCurrentUser()) return [];
  const db = await createDbClient();
  const [profiles, rules, registrations, certificates, members, projects, likes, comments,
    posts, answers, votes, mentors, reviews] = await Promise.all([
    db.from('profiles').select('*').eq('is_profile_private', false),
    getPointRules(),
    db.from('event_registrations').select('*'),
    db.from('event_certificates').select('*'),
    db.from('event_team_members').select('*'),
    db.from('projects').select('*').eq('is_hidden', false),
    db.from('project_likes').select('*'),
    db.from('project_comments').select('*').eq('is_hidden', false),
    db.from('forum_posts').select('*').eq('is_hidden', false),
    db.from('forum_answers').select('*').eq('is_hidden', false),
    db.from('forum_upvotes').select('*'),
    db.from('mentor_profiles').select('*').eq('status', 'approved'),
    db.from('code_reviews').select('*'),
  ]);
  for (const result of [profiles, registrations, certificates, members, projects, likes,
    comments, posts, answers, votes, mentors, reviews]) {
    if (result.error) throw new Error(result.error.message);
  }
  const scores = new Map<string, LeaderboardEntry>();
  const ids = new Map<string, string>();
  for (const p of profiles.data ?? []) {
    if (p.is_profile_private || p.is_hidden_from_leaderboard || p.is_suspended) continue;
    ids.set(p.email.toLowerCase(), p.id);
    scores.set(p.id, {
      userId: p.id, name: p.full_name, email: '', courseYear: p.course_year,
      githubUsername: p.github_username, eventsPoints: 0, projectsPoints: 0, forumPoints: 0,
      mentorshipPoints: 0, totalPoints: 0, score: 0, rank: 0, badges: [], firstActivityAt: '',
    });
  }
  const weights = new Map(rules.map(rule => [rule.actionKey, rule]));
  const counts = new Map<string, number>();
  const badges = new Map([
    ['event_registered', 'First Event'], ['hackathon_team', 'Hackathon Hero'],
    ['project_posted', 'Builder'], ['forum_answer_accepted', 'Problem Solver'],
    ['code_review_completed', 'Mentor'],
  ]);
  // Campus calendar boundaries in India, with weeks starting on Monday.
  const offset = 330 * 60000;
  const start = new Date(Date.now() + offset);
  start.setUTCHours(0, 0, 0, 0);
  if (time === 'month') start.setUTCDate(1);
  if (time === 'week') start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
  const since = time === 'all' ? 0 : start.getTime() - offset;
  function award(id: string | undefined, action: string, date: string, item?: string) {
    const entry = id && scores.get(id);
    const rule = weights.get(action);
    if (!entry || !rule || !(Date.parse(date) >= since)) return;
    if (item) {
      const key = action + ':' + item;
      const count = counts.get(key) ?? 0;
      if (count >= 20) return;
      counts.set(key, count + 1);
    }
    entry[`${rule.category}Points`] += rule.points;
    const badge = badges.get(action);
    if (badge && !entry.badges.includes(badge)) entry.badges.push(badge);
    entry.totalPoints += rule.points;
    if (category === 'overall' || category === rule.category) entry.score += rule.points;
    if (!entry.firstActivityAt || date < entry.firstActivityAt) entry.firstActivityAt = date;
  }
  for (const r of registrations.data ?? []) award(r.user_id, 'event_registered', r.registered_at);
  for (const c of certificates.data ?? []) award(c.user_id, 'certificate_earned', c.issued_at);
  for (const m of members.data ?? []) award(ids.get(m.member_email.toLowerCase()), 'hackathon_team', m.created_at);
  const owners = new Map((projects.data ?? []).map(p => [p.id, p.owner_id]));
  for (const p of projects.data ?? []) award(p.owner_id, 'project_posted', p.created_at);
  for (const l of likes.data ?? []) {
    const owner = owners.get(l.project_id);
    if (owner !== l.user_id) award(owner, 'project_like_received', l.created_at, l.project_id);
  }
  for (const c of comments.data ?? []) {
    const owner = owners.get(c.project_id);
    if (owner !== c.user_id) award(owner, 'project_comment_received', c.created_at, c.project_id);
  }
  const threads = new Map((posts.data ?? []).map(p => [p.id, p]));
  const authors = new Map<string, string>();
  for (const p of threads.values()) {
    authors.set('post:' + p.id, p.author_id);
    if (p.type === 'question') award(p.author_id, 'forum_question_posted', p.created_at);
  }
  for (const a of answers.data ?? []) {
    const post = threads.get(a.post_id);
    if (!post) continue;
    authors.set('answer:' + a.id, a.author_id);
    award(a.author_id, 'forum_answer_posted', a.created_at);
    if (post.accepted_answer_id === a.id && post.author_id !== a.author_id)
      award(a.author_id, 'forum_answer_accepted', a.created_at);
  }
  for (const v of votes.data ?? []) {
    const key = v.item_type + ':' + v.item_id;
    const author = authors.get(key);
    if (author !== v.user_id) award(author, 'forum_upvote_received', v.created_at, key);
  }
  const mentorIds = new Map((mentors.data ?? []).map(m => [m.id, m.user_id]));
  for (const r of reviews.data ?? []) {
    if (r.mentor_id && ['reviewed', 'resolved'].includes(r.status))
      award(mentorIds.get(r.mentor_id), 'code_review_completed', r.updated_at);
  }
  return [...scores.values()].filter(e => e.score > 0)
    .sort((a, b) => b.score - a.score || a.firstActivityAt.localeCompare(b.firstActivityAt) || a.userId.localeCompare(b.userId))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
});

export async function getLeaderboardEntries(options?: {
  timeFilter?: LeaderboardTimeFilter;
  categoryFilter?: LeaderboardCategoryFilter;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<LeaderboardEntry[]> {
  const rows = await loadRankings(options?.timeFilter ?? 'all', options?.categoryFilter ?? 'overall');
  const query = options?.search?.trim().toLowerCase();
  const matches = query ? rows.filter(r => [r.name, r.courseYear].some(s => s?.toLowerCase().includes(query))) : rows;
  const offset = Math.max(0, options?.offset || 0);
  return matches.slice(offset, offset + Math.min(100, Math.max(0, options?.limit ?? 50)));
}

export async function getUserLeaderboardPosition(
  userId: string,
  timeFilter: LeaderboardTimeFilter = 'all',
  categoryFilter: LeaderboardCategoryFilter = 'overall',
): Promise<UserLeaderboardPosition | null> {
  const rows = await loadRankings(timeFilter, categoryFilter);
  const index = rows.findIndex(row => row.userId === userId);
  if (index < 0) return null;
  const { rank, score, totalPoints, badges } = rows[index];
  const nextRankScore = rows[index - 1]?.score ?? 0;
  return { userId, rank, score, totalPoints, badges, nextRankScore, pointsToNextRank: Math.max(0, nextRankScore - score) };
}

/**
 * Retrieve point rules from the database or default rules fallback.
 */
export async function getPointRules(): Promise<PointRuleItem[]> {
  if (!(await isFirestoreConfigured())) {
    return DEFAULT_POINT_RULES;
  }

  try {
    const supabase = await createDbClient();
    const { data, error } = await supabase
      .from('point_rules')
      .select('action_key, points, category, description')
      .order('points', { ascending: false });

    if (error || !data || data.length === 0) {
      return DEFAULT_POINT_RULES;
    }

    return data.map((r) => ({
      actionKey: r.action_key,
      points: r.points,
      category: r.category as 'events' | 'projects' | 'forum' | 'mentorship',
      description: r.description,
    }));
  } catch {
    return DEFAULT_POINT_RULES;
  }
}

/**
 * Organizers/admins can toggle leaderboard visibility for a user (Step 6 moderation).
 */
export async function toggleUserLeaderboardVisibility(
  targetUserId: string,
  isHidden: boolean
): Promise<{ success: boolean; error?: string }> {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== 'organizer') {
    return { success: false, error: 'Unauthorized: Only organizers can moderate leaderboard visibility.' };
  }

  if (!(await isFirestoreConfigured())) {
    return { success: false, error: 'Firestore is not configured.' };
  }

  try {
    const supabase = await createDbClient();
    const { error } = await supabase
      .from('profiles')
      .update({ is_hidden_from_leaderboard: isHidden })
      .eq('id', targetUserId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update visibility';
    return { success: false, error: message };
  }
}
