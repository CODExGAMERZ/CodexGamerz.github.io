import {
  realGitHubSnapshot,
  fallbackContributionGrid,
  DEFAULT_ACTIVITIES,
  type ContributionDay,
  type ContributionGrid,
  type ActivityItem,
} from '../data/githubFallback';
import { DEFAULT_GIT_STATS, SITE } from '../data/site';

const USERNAME = SITE.githubUsername;
const CACHE_KEY = 'codexgamerz_github_cache_v2';
const REFRESH_TTL_MS = 30 * 60 * 1000; // 30 minutes max refresh rate

export interface GitStats {
  repos: number;
  followers: number;
  following: number;
}

export interface GitHubState {
  rawContributions: ContributionDay[];
  availableYears: string[];
  activities: ActivityItem[];
  gitStats: GitStats;
  contribLoading: boolean;
  activitiesLoading: boolean;
  lastUpdated: number;
  synced: boolean;
}

interface PersistedCache {
  lastUpdated: number;
  rawContributions?: ContributionDay[];
  activities?: ActivityItem[];
  gitStats?: GitStats;
}

export function formatRelativeTime(isoString: string): string {
  if (!isoString) return 'recently';
  const date = new Date(isoString);
  const diffMs = Math.max(0, Date.now() - date.getTime());
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

function computeAvailableYears(days: ContributionDay[]): string[] {
  const yearSet = new Set(days.map((d) => d.date.substring(0, 4)).filter(Boolean));
  const sorted = Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
  return ['last', ...sorted];
}

function readCache(): PersistedCache | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedCache;
    if (!parsed || typeof parsed.lastUpdated !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(patch: PersistedCache): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(patch));
  } catch {
    // ignore quota errors
  }
}

interface RawGitHubEvent {
  type: string;
  created_at: string;
  repo: { name: string };
  payload?: {
    commits?: unknown[];
    size?: number;
    distinct_size?: number;
    ref?: string;
    ref_type?: string;
    action?: string;
    release?: { tag_name?: string };
  };
}

interface RawGitHubRepo {
  name?: string;
  fork?: boolean;
  default_branch?: string;
  pushed_at?: string;
  html_url?: string;
}

function parseGitHubEvents(eventsList: RawGitHubEvent[]): ActivityItem[] {
  const parsed: ActivityItem[] = [];
  const getShortRepoName = (fullName: string) => fullName.replace(/^CODExGAMERZ\//, '');

  eventsList.forEach((e) => {
    if (parsed.length >= 6) return;
    let item: ActivityItem | null = null;
    const timeStr = formatRelativeTime(e.created_at);
    const repoName = getShortRepoName(e.repo.name);
    const repoUrl = `https://github.com/${e.repo.name}`;

    if (e.type === 'PushEvent') {
      const commitCount = e.payload?.commits?.length || e.payload?.size || e.payload?.distinct_size || 1;
      const commitText = commitCount === 1 ? 'commit' : 'commits';
      const branch = e.payload?.ref?.replace('refs/heads/', '') || 'main';
      item = {
        type: 'push',
        icon: 'mdi:source-commit',
        color: '#22c55e',
        title: `Pushed ${commitCount} ${commitText} to`,
        repo: repoName,
        branch,
        pushedAt: e.created_at,
        time: timeStr,
        url: repoUrl,
      };
    } else if (e.type === 'WatchEvent' && e.payload?.action === 'started') {
      item = {
        type: 'star',
        icon: 'mdi:star-outline',
        color: '#eab308',
        title: 'Starred',
        repo: repoName,
        branch: '',
        pushedAt: e.created_at,
        time: timeStr,
        url: repoUrl,
      };
    } else if (e.type === 'ForkEvent') {
      item = {
        type: 'fork',
        icon: 'mdi:source-fork',
        color: '#a78bfa',
        title: 'Forked',
        repo: repoName,
        branch: '',
        pushedAt: e.created_at,
        time: timeStr,
        url: repoUrl,
      };
    } else if (e.type === 'CreateEvent') {
      const refType = e.payload?.ref_type;
      if (refType === 'repository') {
        item = {
          type: 'repo',
          icon: 'mdi:plus-circle-outline',
          color: '#60a5fa',
          title: 'Created repository',
          repo: repoName,
          branch: '',
          pushedAt: e.created_at,
          time: timeStr,
          url: repoUrl,
        };
      } else if (refType === 'branch' || refType === 'tag') {
        const refName = e.payload?.ref || '';
        item = {
          type: 'branch',
          icon: refType === 'tag' ? 'mdi:tag-outline' : 'mdi:source-branch',
          color: '#22d3ee',
          title: `Created ${refType} ${refName} in`,
          repo: repoName,
          branch: '',
          pushedAt: e.created_at,
          time: timeStr,
          url: repoUrl,
        };
      }
    } else if (e.type === 'PullRequestEvent') {
      const action = e.payload?.action || 'opened';
      item = {
        type: 'pr',
        icon: 'mdi:source-pull',
        color: '#f472b6',
        title: `${action.charAt(0).toUpperCase() + action.slice(1)} PR in`,
        repo: repoName,
        branch: '',
        pushedAt: e.created_at,
        time: timeStr,
        url: repoUrl,
      };
    } else if (e.type === 'ReleaseEvent') {
      const tag = e.payload?.release?.tag_name || 'release';
      item = {
        type: 'release',
        icon: 'mdi:tag-outline',
        color: '#fbbf24',
        title: `Published ${tag} in`,
        repo: repoName,
        branch: '',
        pushedAt: e.created_at,
        time: timeStr,
        url: repoUrl,
      };
    } else if (e.type === 'PublicEvent') {
      item = {
        type: 'repo',
        icon: 'mdi:earth',
        color: '#60a5fa',
        title: 'Open-sourced',
        repo: repoName,
        branch: '',
        pushedAt: e.created_at,
        time: timeStr,
        url: repoUrl,
      };
    }

    if (item) parsed.push(item);
  });

  return parsed;
}

function parsePushedRepos(reposList: RawGitHubRepo[]): ActivityItem[] {
  if (!Array.isArray(reposList)) return [];
  return reposList
    .filter((repo) => repo && repo.name && repo.name.toLowerCase() !== USERNAME.toLowerCase() && repo.pushed_at)
    .slice(0, 6)
    .map((repo) => ({
      type: repo.fork ? 'fork' : 'push',
      icon: repo.fork ? 'mdi:source-fork' : 'mdi:source-commit',
      color: repo.fork ? '#a78bfa' : '#22c55e',
      title: repo.fork ? 'Updated fork' : 'Pushed updates to',
      repo: repo.name || '',
      branch: repo.default_branch || 'main',
      pushedAt: repo.pushed_at || '',
      time: formatRelativeTime(repo.pushed_at || ''),
      url: repo.html_url || `https://github.com/${USERNAME}/${repo.name}`,
    }));
}

let state: GitHubState = {
  rawContributions: realGitHubSnapshot,
  availableYears: ['last', '2026', '2025'],
  activities: DEFAULT_ACTIVITIES.map((item) => ({
    ...item,
    time: item.pushedAt ? formatRelativeTime(item.pushedAt) : item.time,
  })),
  gitStats: { ...DEFAULT_GIT_STATS },
  contribLoading: false,
  activitiesLoading: false,
  lastUpdated: 0,
  synced: false,
};

const listeners = new Set<(s: GitHubState) => void>();
let initialized = false;
let inFlight: Promise<void> | null = null;
let timerId: number | null = null;

function emit(): void {
  listeners.forEach((fn) => fn(state));
}

function contributionsFingerprint(days: ContributionDay[]): string {
  if (days.length === 0) return '';
  let sum = 0;
  for (let i = 0; i < days.length; i++) sum += days[i].count;
  return `${days.length}:${days[0].date}:${days[days.length - 1].date}:${sum}`;
}

async function fetchContributions(): Promise<ContributionDay[] | null> {
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}`);
    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.contributions) && data.contributions.length > 0) {
        return data.contributions
          .filter((d: { date?: string }) => d.date)
          .map((d: { date: string; count?: number; level?: number }) => ({
            date: d.date,
            count: Number(d.count) || 0,
            level: Number(d.level) || 0,
          }))
          .sort((a: ContributionDay, b: ContributionDay) => a.date.localeCompare(b.date));
      }
    }
  } catch {
    // Fallback below
  }

  try {
    const res = await fetch(`https://api.github.com/users/${USERNAME}/events?per_page=100`);
    if (res.ok) {
      const events = (await res.json()) as RawGitHubEvent[];
      if (Array.isArray(events) && events.length > 0) {
        const eventMap: Record<string, number> = {};
        events.forEach((ev) => {
          if (ev.created_at) {
            const day = ev.created_at.split('T')[0];
            eventMap[day] = (eventMap[day] || 0) + 1;
          }
        });
        return realGitHubSnapshot.map((d) => {
          if (eventMap[d.date] && eventMap[d.date] > d.count) {
            const count = eventMap[d.date];
            const level = count > 8 ? 4 : count > 4 ? 3 : count > 2 ? 2 : 1;
            return { ...d, count, level };
          }
          return d;
        });
      }
    }
  } catch {
    // Ignore fallback failure
  }

  return null;
}

async function fetchStats(): Promise<GitStats | null> {
  try {
    const res = await fetch(`https://api.github.com/users/${USERNAME}`, {
      headers: { Accept: 'application/vnd.github.v3+json' },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data && data.public_repos !== undefined) {
      return {
        repos: Number(data.public_repos),
        followers: Number(data.followers),
        following: Number(data.following),
      };
    }
  } catch {
    // Ignore transient failure
  }
  return null;
}

async function fetchActivities(): Promise<ActivityItem[] | null> {
  let merged: ActivityItem[] = [];
  try {
    const res = await fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=30`, {
      headers: { Accept: 'application/vnd.github.v3+json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) merged = parseGitHubEvents(data);
    }
  } catch {
    // Ignore transient failure
  }

  if (merged.length < 5) {
    try {
      const repoRes = await fetch(`https://api.github.com/users/${USERNAME}/repos?sort=pushed&per_page=8`, {
        headers: { Accept: 'application/vnd.github.v3+json' },
      });
      if (repoRes.ok) {
        const repoData = await repoRes.json();
        const repoActivities = parsePushedRepos(repoData);
        const seen = new Set(merged.map((m) => m.repo.toLowerCase()));
        for (const item of repoActivities) {
          if (!seen.has(item.repo.toLowerCase())) {
            merged.push(item);
            seen.add(item.repo.toLowerCase());
          }
          if (merged.length >= 6) break;
        }
      }
    } catch {
      // Ignore transient failure
    }
  }

  return merged.length > 0 ? merged.slice(0, 6) : null;
}

export async function refreshGitHubData(force = false): Promise<void> {
  if (typeof window === 'undefined') return;
  if (!force && state.lastUpdated && Date.now() - state.lastUpdated < REFRESH_TTL_MS) {
    return;
  }
  if (inFlight) return inFlight;

  state = { ...state, contribLoading: true, activitiesLoading: true };
  emit();

  inFlight = (async () => {
    const [nextContrib, nextStats, nextActivities] = await Promise.all([
      fetchContributions(),
      fetchStats(),
      fetchActivities(),
    ]);

    const patch: Partial<GitHubState> = {
      contribLoading: false,
      activitiesLoading: false,
      lastUpdated: Date.now(),
      synced: Boolean(nextContrib || nextStats || nextActivities || state.synced),
    };

    if (nextContrib && nextContrib.length > 0) {
      // Keep existing reference if identical so nothing unnecessarily updates
      if (contributionsFingerprint(nextContrib) !== contributionsFingerprint(state.rawContributions)) {
        patch.rawContributions = nextContrib;
        patch.availableYears = computeAvailableYears(nextContrib);
      }
    }

    if (nextStats) {
      patch.gitStats = nextStats;
    }

    if (nextActivities && nextActivities.length > 0) {
      patch.activities = nextActivities;
    }

    state = { ...state, ...patch };
    writeCache({
      lastUpdated: state.lastUpdated,
      rawContributions: state.rawContributions,
      activities: state.activities,
      gitStats: state.gitStats,
    });
    emit();
  })().finally(() => {
    inFlight = null;
  });

  return inFlight;
}

function init(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const cached = readCache();
  if (cached) {
    const rawContributions =
      Array.isArray(cached.rawContributions) && cached.rawContributions.length > 0
        ? cached.rawContributions
        : state.rawContributions;
    const activities =
      Array.isArray(cached.activities) && cached.activities.length > 0
        ? cached.activities.map((item) => ({
            ...item,
            time: item.pushedAt ? formatRelativeTime(item.pushedAt) : item.time,
          }))
        : state.activities;
    const gitStats = cached.gitStats?.repos !== undefined ? cached.gitStats : state.gitStats;

    state = {
      ...state,
      rawContributions,
      availableYears: computeAvailableYears(rawContributions),
      activities,
      gitStats,
      lastUpdated: cached.lastUpdated,
      synced: true,
    };
  }

  // Defer live network refresh slightly so initial LCP is never delayed
  window.setTimeout(() => {
    void refreshGitHubData(false);
  }, 1500);

  // Refresh at most every 30 minutes
  timerId = window.setInterval(() => {
    if (!document.hidden) void refreshGitHubData(false);
  }, REFRESH_TTL_MS);

  window.addEventListener('beforeunload', () => {
    if (timerId !== null) window.clearInterval(timerId);
  });
}

export function subscribeGitHubData(fn: (s: GitHubState) => void): () => void {
  init();
  listeners.add(fn);
  fn(state);
  return () => {
    listeners.delete(fn);
  };
}

export function buildContributionGrid(
  rawContributions: ContributionDay[],
  selectedYear: string
): {
  contributionGrid: ContributionGrid;
  totalContributions: number;
  dateRangeText: string;
  maxDayCount: number;
} {
  if (!rawContributions || rawContributions.length === 0) {
    return {
      contributionGrid: fallbackContributionGrid,
      totalContributions: 0,
      dateRangeText: '',
      maxDayCount: 1,
    };
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const pastAndPresentDays = rawContributions.filter((d) => d.date <= todayStr);

  let targetDays: ContributionDay[];
  if (selectedYear === 'last') {
    targetDays = pastAndPresentDays.length >= 365 ? pastAndPresentDays.slice(-365) : rawContributions.slice(-365);
  } else {
    targetDays = rawContributions.filter((d) => d.date.startsWith(selectedYear) && d.date <= todayStr);
    if (targetDays.length === 0) {
      targetDays = rawContributions.filter((d) => d.date.startsWith(selectedYear));
    }
  }

  if (targetDays.length === 0) {
    targetDays = pastAndPresentDays.slice(-365);
  }

  const totalCount = targetDays.reduce((acc, d) => acc + (d.count || 0), 0);
  const maxCount = targetDays.reduce((m, d) => Math.max(m, d.count || 0), 1);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formatDate = (isoStr: string) => {
    if (!isoStr) return '';
    const [y, m] = isoStr.split('-').map(Number);
    return `${months[m - 1]} ${y}`;
  };
  const rangeText =
    targetDays.length > 0 ? `${formatDate(targetDays[0].date)} – ${formatDate(targetDays[targetDays.length - 1].date)}` : '';

  const [startYear, startMonth, startDay] = targetDays[0].date.split('-').map(Number);
  const startDateObj = new Date(Date.UTC(startYear, startMonth - 1, startDay));
  const startDayOfWeek = startDateObj.getUTCDay();

  const paddedDays: ContributionDay[] = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    paddedDays.push({ date: '', count: 0, level: 0, isPlaceholder: true });
  }
  targetDays.forEach((d) => {
    paddedDays.push({
      date: d.date,
      count: d.count || 0,
      level: d.level || 0,
      isPlaceholder: false,
    });
  });
  while (paddedDays.length % 7 !== 0) {
    paddedDays.push({ date: '', count: 0, level: 0, isPlaceholder: true });
  }

  const grid: ContributionGrid = [];
  for (let i = 0; i < paddedDays.length; i += 7) {
    grid.push(paddedDays.slice(i, i + 7));
  }

  return {
    contributionGrid: grid,
    totalContributions: totalCount,
    dateRangeText: rangeText,
    maxDayCount: maxCount,
  };
}
