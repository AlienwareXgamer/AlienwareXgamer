import fs from 'node:fs';
import path from 'node:path';

const USERNAME = 'AlienwareXgamer';
const README_PATH = path.resolve('README.md');
const START_MARKER = '<!-- RECENT_ACTIVITY:START -->';
const END_MARKER = '<!-- RECENT_ACTIVITY:END -->';

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

function isBotNoise(event) {
  if (event.type === 'PushEvent' || event.type === 'CreateEvent') {
    const ref = event.payload?.ref ?? '';
    if (ref === 'output' || ref === 'refs/heads/output') return true;
  }
  if (event.type === 'PushEvent') {
    const commits = event.payload?.commits ?? [];
    if (
      commits.length > 0 &&
      commits.every((c) => /^chore\((profile|guestbook)\):/i.test(c.message ?? ''))
    ) {
      return true;
    }
  }
  return false;
}

function formatEvent(event) {
  const repo = event.repo?.name ?? 'unknown/repo';
  const repoLink = `[${repo}](https://github.com/${repo})`;
  const date = (event.created_at ?? '').slice(0, 10);

  switch (event.type) {
    case 'PushEvent': {
      const count = event.payload?.size ?? event.payload?.commits?.length ?? 1;
      const unit = count === 1 ? 'commit' : 'commits';
      return `- Pushed ${count} ${unit} to ${repoLink} (${date})`;
    }
    case 'CreateEvent': {
      const refType = event.payload?.ref_type ?? 'resource';
      const ref = event.payload?.ref ? ` \`${event.payload.ref}\`` : '';
      return `- Created ${refType}${ref} in ${repoLink} (${date})`;
    }
    case 'PullRequestEvent':
      return `- ${capitalize(event.payload?.action ?? 'updated')} PR #${event.payload?.number ?? ''} in ${repoLink} (${date})`;
    case 'IssuesEvent':
      return `- ${capitalize(event.payload?.action ?? 'updated')} issue #${event.payload?.issue?.number ?? ''} in ${repoLink} (${date})`;
    case 'WatchEvent':
      return `- Starred ${repoLink} (${date})`;
    case 'ForkEvent':
      return `- Forked ${repoLink} (${date})`;
    default:
      return `- ${event.type.replace(/Event$/, '')} on ${repoLink} (${date})`;
  }
}

async function main() {
  const headers = {
    'Accept': 'application/vnd.github+json',
    'User-Agent': `${USERNAME}-profile-updater`,
  };
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const res = await fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=30`, {
    headers,
  });

  if (!res.ok) {
    throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  }

  const events = await res.json();
  const lines = events.filter((e) => !isBotNoise(e)).slice(0, 5).map(formatEvent);
  const syncedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const block =
    (lines.length > 0 ? lines.join('\n') : '- No recent public activity.') +
    `\n\n<sub>Last synced via GitHub Actions: ${syncedAt} UTC</sub>`;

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
