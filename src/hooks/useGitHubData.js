import { useState, useEffect, useMemo } from 'react';
import {
  realGitHubSnapshot,
  fallbackContributionGrid,
  DEFAULT_ACTIVITIES,
} from '../data/githubFallback';

const USERNAME = 'CODExGAMERZ';
const ACTIVITIES_CACHE_KEY = 'codexgamerz_activities_v1';

function formatRelativeTime(isoString) {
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

function getInitialActivities() {
  try {
    const raw = localStorage.getItem(ACTIVITIES_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.items) && parsed.items.length > 0) {
        return parsed.items.map((item) => ({
          ...item,
          time: item.pushedAt ? formatRelativeTime(item.pushedAt) : item.time,
        }));
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_ACTIVITIES.map((item) => ({
    ...item,
    time: item.pushedAt ? formatRelativeTime(item.pushedAt) : item.time,
  }));
}

function parseGitHubEvents(eventsList) {
  const parsed = [];
  const getShortRepoName = (fullName) => fullName.replace(/^CODExGAMERZ\//, '');

  eventsList.forEach((e) => {
    if (parsed.length >= 6) return;

    let item = null;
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
        color: '#8b5cf6',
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
          color: '#3b82f6',
          title: 'Created repository',
          repo: repoName,
          branch: '',
          pushedAt: e.created_at,
          time: timeStr,
          url: repoUrl,
        };
      } else if (refType === 'branch' || refType === 'tag') {
        const refName = e.payload?.ref;
        item = {
          type: 'branch',
          icon: refType === 'tag' ? 'mdi:tag-outline' : 'mdi:source-branch',
          color: '#06b6d4',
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
        color: '#ec4899',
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
        color: '#f59e0b',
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
        color: '#3b82f6',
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

function parsePushedRepos(reposList) {
  if (!Array.isArray(reposList)) return [];
  return reposList
    .filter((repo) => repo && repo.name && repo.name.toLowerCase() !== USERNAME.toLowerCase() && repo.pushed_at)
    .slice(0, 6)
    .map((repo) => ({
      type: repo.fork ? 'fork' : 'push',
      icon: repo.fork ? 'mdi:source-fork' : 'mdi:source-commit',
      color: repo.fork ? '#8b5cf6' : '#22c55e',
      title: repo.fork ? 'Updated fork' : 'Pushed updates to',
      repo: repo.name,
      branch: repo.default_branch || 'main',
      pushedAt: repo.pushed_at,
      time: formatRelativeTime(repo.pushed_at),
      url: repo.html_url || `https://github.com/${USERNAME}/${repo.name}`,
    }));
}

export default function useGitHubData() {
  const [rawContributions, setRawContributions] = useState(realGitHubSnapshot);
  const [selectedYear, setSelectedYear] = useState('last');
  const [availableYears, setAvailableYears] = useState(['last', '2026', '2025']);
  const [contribLoading, setContribLoading] = useState(false);
  const [activities, setActivities] = useState(getInitialActivities);
  const [gitStats, setGitStats] = useState({ repos: 27, followers: 9, following: 4 });

  // Contributions polling
  useEffect(() => {
    let isMounted = true;

    async function loadContributions() {
      if (isMounted) setContribLoading(true);
      let fetchedDays = [];

      try {
        const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${USERNAME}?t=${Date.now()}`);
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.contributions) && data.contributions.length > 0) {
            fetchedDays = data.contributions
              .filter((d) => d.date)
              .map((d) => ({
                date: d.date,
                count: Number(d.count) || 0,
                level: Number(d.level) || 0,
              }));
          }
        }
      } catch (e) {
        console.warn('Primary contributions API failed, trying fallback:', e);
      }

      if (fetchedDays.length === 0) {
        try {
          const targetUrl = `https://github.com/users/${USERNAME}/contributions`;
          const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`;
          const res = await fetch(proxyUrl);
          if (res.ok) {
            const json = await res.json();
            const html = json.contents;
            if (html && html.includes('ContributionCalendar-day')) {
              const tooltips = {};
              const tooltipRegex = /for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
              let match;
              while ((match = tooltipRegex.exec(html)) !== null) {
                const forId = match[1];
                const text = match[2].trim();
                let count = 0;
                if (!text.startsWith('No contribution')) {
                  const cMatch = text.match(/^([\d,]+)\s+contribution/i);
                  if (cMatch) count = parseInt(cMatch[1].replace(/,/g, ''), 10);
                }
                tooltips[forId] = count;
              }

              const genericTd = /<td\s+[^>]*data-date="([^"]+)"[^>]*>/g;
              while ((match = genericTd.exec(html)) !== null) {
                const fullTag = match[0];
                const date = match[1];
                const idMatch = fullTag.match(/id="([^"]+)"/);
                const levelMatch = fullTag.match(/data-level="([^"]+)"/);
                const id = idMatch ? idMatch[1] : '';
                const level = levelMatch ? parseInt(levelMatch[1], 10) : 0;
                const count = id && tooltips[id] !== undefined ? tooltips[id] : (level > 0 ? level : 0);
                fetchedDays.push({ date, level, count });
              }
            }
          }
        } catch (e) {
          console.warn('Live HTML scrape proxy failed:', e);
        }
      }

      if (fetchedDays.length === 0) {
        try {
          const res = await fetch(`https://api.github.com/users/${USERNAME}/events?per_page=100&t=${Date.now()}`);
          if (res.ok) {
            const events = await res.json();
            if (Array.isArray(events) && events.length > 0) {
              const eventMap = {};
              events.forEach((ev) => {
                if (ev.created_at) {
                  const day = ev.created_at.split('T')[0];
                  eventMap[day] = (eventMap[day] || 0) + 1;
                }
              });

              fetchedDays = realGitHubSnapshot.map((d) => {
                if (eventMap[d.date] && eventMap[d.date] > d.count) {
                  const count = eventMap[d.date];
                  let level = 1;
                  if (count > 8) level = 4;
                  else if (count > 4) level = 3;
                  else if (count > 2) level = 2;
                  return { ...d, count, level };
                }
                return d;
              });
            }
          }
        } catch (e) {
          console.warn('GitHub events fallback failed:', e);
        }
      }

      if (isMounted) {
        if (fetchedDays.length > 0) {
          fetchedDays.sort((a, b) => a.date.localeCompare(b.date));
          setRawContributions(fetchedDays);
          const yearSet = new Set(fetchedDays.map((d) => d.date.substring(0, 4)).filter(Boolean));
          const yearsArr = Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
          setAvailableYears(['last', ...yearsArr]);
        }
        setContribLoading(false);
      }
    }

    loadContributions();
    const interval = setInterval(loadContributions, 60000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // User stats polling
  useEffect(() => {
    let isMounted = true;
    const fetchUserStats = () => {
      fetch(`https://api.github.com/users/${USERNAME}?t=${Date.now()}`, {
        headers: { Accept: 'application/vnd.github.v3+json' },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (isMounted && data && data.public_repos !== undefined) {
            setGitStats({
              repos: data.public_repos,
              followers: data.followers,
              following: data.following,
            });
          }
        })
        .catch((err) => console.error('Error fetching stats:', err));
    };

    fetchUserStats();
    const interval = setInterval(fetchUserStats, 300000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Recent events + recently pushed repos polling
  useEffect(() => {
    let isMounted = true;
    const fetchEvents = async () => {
      let merged = [];
      try {
        const res = await fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=30&t=${Date.now()}`, {
          headers: { Accept: 'application/vnd.github.v3+json' },
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            merged = parseGitHubEvents(data);
          }
        }
      } catch (err) {
        console.warn('Error fetching public events:', err);
      }

      if (merged.length < 5) {
        try {
          const repoRes = await fetch(
            `https://api.github.com/users/${USERNAME}/repos?sort=pushed&per_page=8&t=${Date.now()}`,
            { headers: { Accept: 'application/vnd.github.v3+json' } }
          );
          if (repoRes.ok) {
            const repoData = await repoRes.json();
            const repoActivities = parsePushedRepos(repoData);
            const seenRepos = new Set(merged.map((m) => m.repo.toLowerCase()));
            for (const item of repoActivities) {
              if (!seenRepos.has(item.repo.toLowerCase())) {
                merged.push(item);
                seenRepos.add(item.repo.toLowerCase());
              }
              if (merged.length >= 6) break;
            }
          }
        } catch (err) {
          console.warn('Error fetching pushed repos fallback:', err);
        }
      }

      if (isMounted && merged.length > 0) {
        setActivities(merged.slice(0, 6));
        try {
          localStorage.setItem(ACTIVITIES_CACHE_KEY, JSON.stringify({ items: merged.slice(0, 6) }));
        } catch {
          // ignore storage errors
        }
      }
    };

    fetchEvents();
    const interval = setInterval(fetchEvents, 300000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const { contributionGrid, totalContributions, dateRangeText, maxDayCount } = useMemo(() => {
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

    let targetDays;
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

    const formatDate = (isoStr) => {
      if (!isoStr) return '';
      const [y, m] = isoStr.split('-').map(Number);
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${months[m - 1]} ${y}`;
    };
    const rangeText = targetDays.length > 0 ? `${formatDate(targetDays[0].date)} – ${formatDate(targetDays[targetDays.length - 1].date)}` : '';

    const [startYear, startMonth, startDay] = targetDays[0].date.split('-').map(Number);
    const startDateObj = new Date(Date.UTC(startYear, startMonth - 1, startDay));
    const startDayOfWeek = startDateObj.getUTCDay();

    const paddedDays = [];
    for (let i = 0; i < startDayOfWeek; i++) {
      paddedDays.push({ isPlaceholder: true });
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
      paddedDays.push({ isPlaceholder: true });
    }

    const grid = [];
    for (let i = 0; i < paddedDays.length; i += 7) {
      grid.push(paddedDays.slice(i, i + 7));
    }

    return {
      contributionGrid: grid,
      totalContributions: totalCount,
      dateRangeText: rangeText,
      maxDayCount: maxCount,
    };
  }, [rawContributions, selectedYear]);

  return {
    contributionGrid,
    totalContributions,
    dateRangeText,
    maxDayCount,
    selectedYear,
    setSelectedYear,
    availableYears,
    contribLoading,
    activities,
    gitStats,
  };
}
