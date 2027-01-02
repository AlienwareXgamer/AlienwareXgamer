import fs from 'node:fs';
import path from 'node:path';

const USERNAME = 'AlienwareXgamer';
const README_PATH = path.resolve('README.md');
const START_MARKER = '<!-- RECENT_ACTIVITY:START -->';
const END_MARKER = '<!-- RECENT_ACTIVITY:END -->';

function formatEvent(event) {
  const repo = event.repo?.name ?? 'unknown/repo';
  const repoLink = `[${repo}](https://github.com/${repo})`;
  const date = (event.created_at ?? '').slice(0, 10);

  switch (event.type) {
    case 'PushEvent': {
      const count = event.payload?.size ?? event.payload?.commits?.length ?? 1;
      return `- Pushed ${count} commit(s) to ${repoLink} (${date})`;
    }
    case 'CreateEvent':
      return `- Created ${event.payload?.ref_type ?? 'resource'} in ${repoLink} (${date})`;
    case 'PullRequestEvent':
      return `- ${event.payload?.action ?? 'Updated'} PR #${event.payload?.number ?? ''} in ${repoLink} (${date})`;
    case 'IssuesEvent':
      return `- ${event.payload?.action ?? 'Updated'} issue #${event.payload?.issue?.number ?? ''} in ${repoLink} (${date})`;
    case 'WatchEvent':
      return `- Starred ${repoLink} (${date})`;
    case 'ForkEvent':
      return `- Forked ${repoLink} (${date})`;
    default:
      return `- ${event.type.replace(/Event$/, '')} on ${repoLink} (${date})`;
  }
}

async function main() {
  const res = await fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=15`, {
    headers: {
      'Accept': 'application/vnd.github+json',
      'User-Agent': `${USERNAME}-profile-updater`,
    },
  });

  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }

  const events = await res.json();
  const lines = events.slice(0, 5).map(formatEvent);
  const block = lines.length > 0 ? lines.join('\n') : '- No recent public activity.';

  const readme = fs.readFileSync(README_PATH, 'utf8');
  const startIdx = readme.indexOf(START_MARKER);
  const endIdx = readme.indexOf(END_MARKER);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error('Could not find RECENT_ACTIVITY markers in README.md');
  }

  const updated =
    readme.slice(0, startIdx + START_MARKER.length) +
    '\n' +
    block +
    '\n' +
    readme.slice(endIdx);

  if (updated !== readme) {
    fs.writeFileSync(README_PATH, updated, 'utf8');
    console.log('Updated README.md with latest activity.');
  } else {
    console.log('README.md activity is already up to date.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
