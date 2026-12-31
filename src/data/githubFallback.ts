export interface ContributionDay {
  date: string;
  count: number;
  level: number;
  isPlaceholder?: boolean;
}

export type ContributionGrid = ContributionDay[][];

export interface ActivityItem {
  type: string;
  icon: string;
  color: string;
  title: string;
  repo: string;
  branch: string;
  pushedAt: string;
  time: string;
  url: string;
}

export const activeContributionsMap: Record<string, [number, number]> = {
  '2026-02-08': [2, 14], '2026-02-22': [1, 5], '2026-05-10': [1, 1], '2026-05-24': [1, 3],
  '2026-05-31': [3, 21], '2026-06-14': [2, 13], '2026-06-21': [3, 27], '2026-07-05': [1, 1],
  '2026-02-09': [1, 1], '2026-02-23': [1, 1], '2026-05-11': [1, 4], '2026-06-15': [1, 8],
  '2026-06-22': [1, 9], '2026-06-29': [1, 7], '2026-02-10': [3, 23], '2026-05-26': [1, 2],
  '2026-06-16': [4, 40], '2026-06-23': [1, 2], '2026-08-11': [1, 10], '2026-05-27': [1, 2],
  '2026-06-17': [1, 3], '2026-06-24': [1, 5], '2026-07-01': [1, 8], '2026-02-12': [1, 1],
  '2026-02-19': [1, 6], '2026-02-26': [1, 7], '2026-05-28': [4, 33], '2026-06-04': [1, 5],
  '2026-06-18': [1, 7], '2026-06-25': [1, 1], '2026-02-20': [1, 7], '2026-05-08': [1, 1],
  '2026-05-29': [3, 29], '2026-06-19': [2, 12], '2026-06-26': [1, 1], '2026-02-21': [1, 3],
  '2026-05-09': [1, 2], '2026-05-23': [2, 17], '2026-05-30': [3, 21], '2026-06-20': [1, 3],
  '2026-06-27': [1, 1],
};

export const realGitHubSnapshot: ContributionDay[] = (() => {
  const result: ContributionDay[] = [];
  const start = new Date(Date.UTC(2025, 7, 10));
  const end = new Date(Date.UTC(2026, 7, 12));
  const cur = new Date(start);
  while (cur <= end) {
    const iso = cur.toISOString().split('T')[0];
    const item = activeContributionsMap[iso];
    result.push({
      date: iso,
      level: item ? item[0] : 0,
      count: item ? item[1] : 0,
    });
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return result;
})();

export const fallbackContributionGrid: ContributionGrid = (() => {
  const grid: ContributionGrid = [];
  for (let w = 0; w < 53; w++) {
    const week: ContributionDay[] = [];
    for (let d = 0; d < 7; d++) {
      const rand = ((w * 37 + d * 17) % 100) / 100;
      let level = 0;
      if (rand > 0.88) level = 4;
      else if (rand > 0.74) level = 3;
      else if (rand > 0.55) level = 2;
      else if (rand > 0.35) level = 1;
      week.push({
        level,
        isPlaceholder: false,
        date: '',
        count: level ? level * 3 : 0,
      });
    }
    grid.push(week);
  }
  return grid;
})();

export const DEFAULT_ACTIVITIES: ActivityItem[] = [
  { type: 'push', icon: 'mdi:source-commit', color: '#22c55e', title: 'Pushed updates to', repo: 'CodexGamerz.github.io', branch: 'main', pushedAt: '2026-12-11T20:15:12Z', time: 'today', url: 'https://github.com/CODExGAMERZ/CodexGamerz.github.io' },
  { type: 'push', icon: 'mdi:source-commit', color: '#22c55e', title: 'Pushed updates to', repo: 'gpu-quantization-benchmarks', branch: 'main', pushedAt: '2026-10-13T14:57:05Z', time: '2mo ago', url: 'https://github.com/CODExGAMERZ/gpu-quantization-benchmarks' },
  { type: 'push', icon: 'mdi:source-commit', color: '#22c55e', title: 'Pushed updates to', repo: 'akshar-setu', branch: 'main', pushedAt: '2026-10-02T18:41:18Z', time: '2mo ago', url: 'https://github.com/CODExGAMERZ/akshar-setu' },
  { type: 'push', icon: 'mdi:source-commit', color: '#22c55e', title: 'Pushed updates to', repo: 'homogenous', branch: 'main', pushedAt: '2026-09-15T02:12:37Z', time: '2mo ago', url: 'https://github.com/CODExGAMERZ/homogenous' },
  { type: 'push', icon: 'mdi:source-commit', color: '#22c55e', title: 'Pushed updates to', repo: 'JarvisRAG', branch: 'main', pushedAt: '2026-07-01T07:59:44Z', time: '5mo ago', url: 'https://github.com/CODExGAMERZ/JarvisRAG' },
  { type: 'push', icon: 'mdi:source-commit', color: '#22c55e', title: 'Pushed updates to', repo: 'B.Tech-AI-Tutor-7B', branch: 'main', pushedAt: '2026-06-29T09:06:32Z', time: '5mo ago', url: 'https://github.com/CODExGAMERZ/B.Tech-AI-Tutor-7B' },
];
