// Optional maintenance step on macOS with WebP tools installed. Commit outputs with the photos.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, extname } from 'node:path';
import { HERO_IMAGE, PORTFOLIO_ITEMS } from '../src/data/portfolioData.js';

// Start from the saved list so photos resized by hand, such as Richa's portrait, are kept.
const variants = JSON.parse(readFileSync('src/data/imageVariants.json', 'utf8'));
mkdirSync('public/looks', { recursive: true });
for (const src of new Set([HERO_IMAGE.src, ...PORTFOLIO_ITEMS.map(item => item.src)])) {
  if (!src.startsWith('/wp-content/') || !/\.jpe?g$/i.test(src)) continue;
  const file = 'public' + src;
  const width = Number(execFileSync('sips', ['-g', 'pixelWidth', file], { encoding: 'utf8' }).match(/pixelWidth: (\d+)/)[1]);
  const sizes = src === HERO_IMAGE.src ? [480, 768, 1080, 1440] : [400, 800];
  variants[src] = [...new Set(sizes.map(size => Math.min(width, size)))].map(size => {
    const output = '/looks/' + basename(src, extname(src)) + '-' + size + '.webp';
    execFileSync('cwebp', ['-quiet', '-m', '6', '-q', '76', '-resize', String(size), '0', file, '-o', 'public' + output]);
    return output + ' ' + size + 'w';
  }).join(', ');
}
writeFileSync('src/data/imageVariants.json', JSON.stringify(variants, null, 2) + '\n');
