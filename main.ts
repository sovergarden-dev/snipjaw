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
for (const file of files) {
  const image = readFileSync(join(shots, file));
  if (image.length > 262144 || image.readUInt16BE(0) !== 0xffd8) throw new Error('Invalid JPEG: ' + file);
}
mkdirSync(output, {recursive: true});
for (const name of ['game', 'screenshots']) cpSync(join(root, name), join(output, name), {recursive: true});
const dossier = buildDossier(output, {
  text_max_bytes: 163840, screenshots: {max: 3, max_bytes: 262144},
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000
});
if (dossier.length > 1572864) throw new Error('Dossier exceeds this competition’s size limit');
writeFileSync(join(output, 'dossier.json'), dossier);
