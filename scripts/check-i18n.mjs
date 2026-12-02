// Checks that every language file has exactly the same keys as English, that no value is empty,
// and that {{ params }} match. Run: npm run i18n:check  (exits 1 on any problem)
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = 'public/i18n';
const BASE = 'en';
let problems = 0;

const flatten = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [[`${prefix}${k}`, v]],
  );
const params = (text) => [...String(text).matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort().join(',');
// Plural forms (Intl.PluralRules categories) differ by language: Arabic has six, English two.
// A key ending in one of them may be missing/extra if the group has "other", and may drop {{ count }}.
const PLURAL = /\.(zero|one|two|few|many|other)$/;
const pluralGroup = (key, keys) => PLURAL.test(key) && keys.has(key.replace(PLURAL, '.other'));
const report = (msg) => (problems++, console.error('  ✗ ' + msg));

function checkFolder(dir) {
  const files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  const scope = relative(ROOT, dir) || '(shared)';
  if (!files.includes(`${BASE}.json`)) return;

  const base = new Map(flatten(JSON.parse(readFileSync(join(dir, `${BASE}.json`), 'utf8'))));
  for (const file of files.filter((f) => f !== `${BASE}.json`)) {
    const lang = file.replace('.json', '');
    const other = new Map(flatten(JSON.parse(readFileSync(join(dir, file), 'utf8'))));
    console.log(`${scope} · ${lang}: ${other.size} keys`);

    for (const [key, value] of base) {
      if (!other.has(key)) {
        if (!pluralGroup(key, other)) report(`${scope}/${lang}: missing "${key}"`);
      } else if (String(other.get(key)).trim() === '') report(`${scope}/${lang}: empty "${key}"`);
      else if (!PLURAL.test(key) && params(value) !== params(other.get(key)))
        report(`${scope}/${lang}: params differ in "${key}" ({{ ${params(value)} }} in ${BASE})`);
    }
    for (const key of other.keys()) {
      if (!base.has(key) && !pluralGroup(key, base)) report(`${scope}/${lang}: extra key "${key}" (not in ${BASE})`);
    }
  }
}

function walk(dir) {
  checkFolder(dir);
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path);
  }
}

walk(ROOT);
console.log(problems ? `\n${problems} problem(s).` : '\nAll translations are in sync.');
process.exit(problems ? 1 : 0);
