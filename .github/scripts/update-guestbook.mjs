import fs from 'node:fs';
import path from 'node:path';

const README_PATH = path.resolve('README.md');
const START_MARKER = '<!-- GUESTBOOK:START -->';
const END_MARKER = '<!-- GUESTBOOK:END -->';
const MAX_ENTRIES = 5;

function sanitize(text) {
  return String(text ?? '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/\|/g, '\\|')
    .replace(/`/g, '\\`')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

function main() {
  const user = sanitize(process.env.ISSUE_USER || 'anonymous').replace(/^@/, '');
  let body = sanitize(process.env.ISSUE_BODY || '');
  const titleFallback = sanitize((process.env.ISSUE_TITLE || '').replace(/^guestbook:\s*/i, ''));

  if (!body || /^leave a short message here/i.test(body)) {
    body = titleFallback || 'Signed the guestbook!';
  }

  const date = new Date().toISOString().slice(0, 10);

  const readme = fs.readFileSync(README_PATH, 'utf8');
  const startIdx = readme.indexOf(START_MARKER);
  const endIdx = readme.indexOf(END_MARKER);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error('Could not find GUESTBOOK markers in README.md');
  }

  const existingBlock = readme.slice(startIdx + START_MARKER.length, endIdx).trim();
  const existingRows = existingBlock
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('| [@') || line.startsWith('| @'));

  const newRow = `| [@${user}](https://github.com/${user}) | ${body} | ${date} |`;
  const rows = [newRow, ...existingRows].slice(0, MAX_ENTRIES);

  const table = [
    '| Visitor | Message | Date |',
    '| :--- | :--- | :--- |',
    ...rows,
  ].join('\n');

  const updated =
    readme.slice(0, startIdx + START_MARKER.length) +
    '\n' +
    table +
    '\n' +
    readme.slice(endIdx);

  fs.writeFileSync(README_PATH, updated, 'utf8');
  console.log(`Added guestbook entry from @${user}.`);
}

main();
