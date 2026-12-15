// After `ng build --base-href /<repo>/`: make deep links work on GitHub Pages.
// Pages serves 404.html for unknown paths, so a copy of index.html lets the Angular router take over.
import { copyFileSync, writeFileSync } from 'node:fs';
const out = 'dist/latriva-new-ui/browser';
copyFileSync(`${out}/index.html`, `${out}/404.html`);
writeFileSync(`${out}/.nojekyll`, '');
console.log('GitHub Pages: 404.html + .nojekyll written to', out);
