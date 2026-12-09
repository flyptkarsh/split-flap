import { cp, mkdir, rm, writeFile } from 'node:fs/promises';

// Keep the Pages artifact limited to the public demo and its static assets.
await rm('_site', { recursive: true, force: true });
await mkdir('_site', { recursive: true });
for (const path of ['index.html', 'dist', 'examples', 'docs']) {
  await cp(path, `_site/${path}`, { recursive: true });
}
await writeFile('_site/.nojekyll', '');
