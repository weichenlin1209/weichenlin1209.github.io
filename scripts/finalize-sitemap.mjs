import { readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = path.join(projectRoot, 'dist');
const sourcePath = path.join(outputDir, 'sitemap-0.xml');
const targetPath = path.join(outputDir, 'sitemap.xml');
const indexPath = path.join(outputDir, 'sitemap-index.xml');

await rename(sourcePath, targetPath);

const sitemapIndex = await readFile(indexPath, 'utf8');
await writeFile(indexPath, sitemapIndex.replaceAll('sitemap-0.xml', 'sitemap.xml'));
