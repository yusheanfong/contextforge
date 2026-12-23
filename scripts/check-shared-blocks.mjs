import { readFileSync, readdirSync } from 'node:fs';

const BLOCK = /^[ \t]*<!-- forge:shared-block (\S+)(?: variant:(\S+))?[^]*?-->([^]*?)^[ \t]*<!-- \/forge:shared-block (\S+) -->/gm;
const OPENER = /^[ \t]*<!-- forge:shared-block /gm;
const groups = new Map();
const problems = [];

for (const name of readdirSync('skills', { recursive: true }).filter((f) => f.endsWith('.md'))) {
  const text = readFileSync(`skills/${name}`, 'utf8');
  const found = [...text.matchAll(BLOCK)];
  if (found.length !== (text.match(OPENER) ?? []).length) problems.push(`${name}: a block is not closed`);
  for (const [, block, variant = '', body, closer] of found) {
    if (block !== closer) problems.push(`${name}: ${block} is closed as ${closer}`);
    const key = `${block} ${variant}`.trim();
    groups.set(key, [...(groups.get(key) ?? []), { name, body: body.replace(/\s+/g, ' ').trim() }]);
  }
}
for (const [key, copies] of groups) {
  for (const copy of copies.slice(1)) {
    if (copy.body !== copies[0].body) problems.push(`${key}: ${copy.name} differs from ${copies[0].name}`);
  }
}
if (!groups.size) problems.push('no shared blocks found: run this from the repo root');
console.log(problems.length ? `DRIFT\n${problems.join('\n')}` : `OK: ${groups.size} blocks, ${[...groups.values()].flat().length} copies`);
process.exit(problems.length ? 1 : 0);
