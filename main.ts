import {cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildDossier} from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const expected = ['01-snip.jpg', '02-crown.jpg', '03-riposte.jpg'];
const shots = join(root, 'screenshots');
const files = readdirSync(shots).sort();
if (files.join('|') !== expected.join('|')) throw new Error('Expected cover, tournament win and duel loss JPEGs');

function dimensions(image: Buffer): [number, number] {
  let offset = 2;
  while (offset + 9 <= image.length && image[offset] === 0xff) {
    const marker = image[offset + 1];
    const length = image.readUInt16BE(offset + 2);
    if (length < 2 || offset + length + 2 > image.length) break;
    if ([0xc0, 0xc1, 0xc2].includes(marker)) {
      return [image.readUInt16BE(offset + 7), image.readUInt16BE(offset + 5)];
    }
    offset += 2 + length;
  }
  throw new Error('Missing JPEG frame header');
}

for (const file of files) {
  const image = readFileSync(join(shots, file));
  if (image.length > 262144 || image.readUInt16BE(0) !== 0xffd8) throw new Error('Invalid JPEG: ' + file);
  const [width, height] = dimensions(image);
  if (width !== 1280 || height !== 800) throw new Error(file + ' must be a 1280 × 800 Chrome capture');
}
mkdirSync(output, {recursive: true});
for (const name of ['game', 'screenshots']) cpSync(join(root, name), join(output, name), {recursive: true});
const dossier = buildDossier(output, {
  text_max_bytes: 163840, screenshots: {max: 3, max_bytes: 262144},
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000
});
if (dossier.length > 1572864) throw new Error('Dossier exceeds this competition’s size limit');
writeFileSync(join(output, 'dossier.json'), dossier);
