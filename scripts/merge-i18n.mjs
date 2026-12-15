// Dev helper: node scripts/merge-i18n.mjs <patch.json>  — patch = { en: {...}, ar: {...} } merged into public/i18n/admin/{en,ar}.json (keys replaced per top-level section).
import fs from 'node:fs';
const patch = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const lang of ['en', 'ar']) {
  const file = `public/i18n/admin/${lang}.json`;
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const [k, v] of Object.entries(patch[lang] ?? {})) json[k] = v;
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
}
