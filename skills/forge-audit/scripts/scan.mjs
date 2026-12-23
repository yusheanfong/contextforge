import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename, extname } from 'node:path';

const scope = (process.argv[2] ?? '').replaceAll('\\', '/').replace(/^\.?\/+|\/+$/g, '');
const CODE = new Set('.js .jsx .mjs .cjs .ts .tsx .vue .svelte .py .rb .php .go .rs .java .kt .swift .dart .cs .c .h .cpp .hpp .m .scala .ex .exs .lua .sh'.split(' '));
const SKIP = /(^|\/)(node_modules|vendor|dist|build|out|target|coverage|generated|graphify-out|doc)\/|\.(min|g|freezed|generated|pb)\./;
const TEST = /(^|\/)(tests?|specs?|__tests__|integration_test)\/|(^|\/)(test_|spec_)|[._-](test|spec)\.|Tests?\.(cs|java|kt|swift)$/;
const DEFINES = /^\s*(?:(?:export|default|public|private|protected|internal|static|async|abstract|final|sealed|override|pub(?:\([^)]*\))?)\s+)*(?:function\*?|class|def|fn|func|fun|interface|enum|struct|trait|mixin|record|const|type)\s+([A-Za-z_$][\w$]{3,})/gm;
const WORD = /[A-Za-z_$][\w$]*/g;
const LARGE = 500;

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8', maxBuffer: 1 << 28 })
  .split('\0')
  .filter((f) => f && !SKIP.test(f));

const uses = new Map();
const defs = new Map();
const large = [];
const texts = new Map();
for (const file of files) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  if (text.length > 2_000_000 || text.includes('\0')) continue;
  texts.set(file, text);
  for (const word of text.match(WORD) ?? []) uses.set(word, (uses.get(word) ?? 0) + 1);
  if (!CODE.has(extname(file)) || TEST.test(file)) continue;
  const lines = text.split('\n').length;
  if (lines > LARGE) large.push([file, lines]);
  for (const [, name] of text.matchAll(DEFINES)) defs.set(name, [...(defs.get(name) ?? []), file]);
}

const inScope = (file) => !scope || file === scope || file.startsWith(`${scope}/`);
const code = [...texts.keys()].filter((f) => CODE.has(extname(f)) && !TEST.test(f) && inScope(f));
if (!code.length) {
  console.log('SCOPE_EMPTY');
  process.exit(0);
}

const mentioned = (file) => {
  const stem = basename(file, extname(file));
  return [...texts].some(([other, text]) => other !== file && text.includes(stem));
};

function print(title, rows, cap) {
  console.log(`${title} (${rows.length})`);
  for (const row of rows.slice(0, cap)) console.log(`  ${row}`);
  if (rows.length > cap) console.log(`  ... ${rows.length - cap} more not shown`);
}

const names = [...defs].filter(([, where]) => where.some(inScope));
print('UNREFERENCED FILES', code.filter((f) => !mentioned(f)), 30);
print('NAMES USED NOWHERE ELSE', names.filter(([name]) => uses.get(name) === 1).map(([name, where]) => `${name} | ${where[0]}`), 40);
print('SAME NAME DEFINED IN SEVERAL FILES', names.map(([name, where]) => [name, [...new Set(where)]]).filter(([, where]) => where.length > 1).sort((a, b) => b[1].length - a[1].length).map(([name, where]) => `${name} | ${where.join(', ')}`), 30);
print(`FILES OVER ${LARGE} LINES`, large.filter(([f]) => inScope(f)).sort((a, b) => b[1] - a[1]).map(([f, n]) => `${f} | ${n} lines`), 15);
