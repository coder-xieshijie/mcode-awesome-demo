#!/usr/bin/env node
// Concatenates src/* (in filename order) into the single-file deliverable.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const srcDir = join(root, 'src');
const out = join(root, 'last-light.html');

const files = (await readdir(srcDir)).filter((f) => /\.(html|js|css)$/.test(f)).sort();
const parts = [];
for (const f of files) parts.push(await readFile(join(srcDir, f), 'utf8'));

const html = parts.join('\n');
await writeFile(out, html);
console.log(`built ${out} from ${files.length} parts, ${(Buffer.byteLength(html) / 1024).toFixed(1)} KiB`);
