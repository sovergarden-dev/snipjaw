const player = [
  ['Fox',2,1,2,0], ['Hare',4,2,6,1], ['Goat',5,0,2,2], ['Cat',4,1,3,2],
  ['Finch',3,2,4,0], ['Mole',4,0,2,1], ['Bear',5,1,4,1], ['Lynx',6,2,3,2],
  ['Owl',5,2,4,2], ['Ram',7,0,1,1], ['Hound',6,0,3,0], ['Fawn',5,1,5,2]
];
const ripper = [
  ['Wolf',8,0,3,1], ['Mole',4,1,1,2], ['Owl',3,2,3,1], ['Cat',2,1,4,0],
  ['Fox',3,0,1,1], ['Wolf',9,0,2,2], ['Ram',6,0,2,0], ['Finch',5,2,2,1],
  ['Hound',5,0,3,2], ['Bear',4,1,4,1], ['Fawn',3,1,3,0], ['Lynx',6,2,2,0]
];
const bastion = [
  ['Pangolin',8,1,6,1], ['Bear',6,1,5,1], ['Hound',8,0,3,0], ['Ram',7,0,2,2],
  ['Pangolin',6,1,6,2], ['Cat',5,1,4,0], ['Wolf',7,0,3,1], ['Owl',4,2,5,1],
  ['Mole',4,1,4,1], ['Goat',7,0,2,0], ['Fawn',3,2,5,1], ['Lynx',5,2,3,2]
];
const crown = [
  ['Moth',8,2,4,2], ['Moth',5,2,3,2], ['Ram',7,0,2,2], ['Wolf',6,0,2,0],
  ['Fox',5,1,4,0], ['Lynx',6,2,2,2], ['Bear',4,1,5,1], ['Finch',5,2,2,0],
  ['Cat',6,1,3,1], ['Fawn',4,2,4,1], ['Goat',6,0,2,1], ['Owl',6,2,3,0]
];
function build(rows, prefix) {
  return rows.map(([animal, atk, top, def, bottom], index) => ({
    head: {id: prefix + index + 'h', animal, value: atk, suit: top},
    body: {id: prefix + index + 'b', animal, value: def, suit: bottom}
  }));
}
export const bosses = ['RIPPER','BASTION','CROWN'];
export function playerDeck() { return build(player, 'p'); }
export function bossDeck(stage) { return build([ripper,bastion,crown][stage], 'r' + stage + '-'); }
export function shuffled(cards, seed) {
  const result = cards.slice();
  for (let i = result.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(seed / 4294967296 * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
