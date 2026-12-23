import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';

const [specPath, proofPath, rootArg = '.'] = process.argv.slice(2);
if (!specPath || !proofPath) {
  console.log('Usage: node check-diagram.mjs <spec.json> <proof.json> <repo-root>');
  process.exit(2);
}
const root = resolve(rootArg);
const spec = JSON.parse(readFileSync(specPath, 'utf8'));
const proof = JSON.parse(readFileSync(proofPath, 'utf8'));
const flat = (s) => s.replace(/\s+/g, ' ').trim();
const problems = [];

function check(kind, id, quotes) {
  if (!Array.isArray(quotes) || quotes.length === 0) {
    problems.push(`${kind} ${id}: no proof given`);
    return;
  }
  for (const { path = '', text = '' } of quotes) {
    const file = resolve(root, path);
    if (!path || !file.startsWith(root + sep)) {
      problems.push(`${kind} ${id}: "${path}" is not a file inside the project`);
      continue;
    }
    if (flat(text).length < 8) {
      problems.push(`${kind} ${id}: the quote from ${path} is too short to prove anything`);
      continue;
    }
    let body;
    try {
      body = readFileSync(file, 'utf8');
    } catch {
      problems.push(`${kind} ${id}: ${path} does not exist`);
      continue;
    }
    if (!flat(body).includes(flat(text))) problems.push(`${kind} ${id}: ${path} does not contain "${text}"`);
  }
}

const boxes = spec.components ?? [];
const arrows = spec.connections ?? [];
for (const c of boxes) check('box', c.id, proof.boxes?.[c.id]);
for (const a of arrows) {
  if (!a.id) problems.push(`arrow ${a.from} -> ${a.to}: has no id`);
  else check('arrow', a.id, proof.arrows?.[a.id]);
}

if (problems.length) {
  console.log(`NOT PROVEN (${problems.length})`);
  for (const p of problems) console.log(`- ${p}`);
  process.exit(1);
}
console.log(`PROVEN: ${boxes.length} boxes, ${arrows.length} arrows`);
