import {stats, stitchCards} from './cards.js';

export function chooseRipperCard(hand) {
  return highest(hand, 'atk', 'MAX ATK');
}

export function chooseBastionReply(hand, blocked) {
  return highest(hand, blocked ? 'atk' : 'def', blocked ? 'RIPOSTE' : 'BRACE');
}

export function chooseCrownStitch(hand, previousArmor, hp) {
  let best;
  let rank = -1;
  for (let head = 0; head < hand.length; head++) {
    for (let body = 0; body < hand.length; body++) {
      const move = stitchCards(hand, head, body);
      const {atk, def, effect} = stats(move.played);
      const hit = Math.max(0, atk - previousArmor);
      const lethal = effect === 'QUICK' && hit >= hp;
      const score = Number(lethal) * 10000 + hit * 100 + def;
      if (score <= rank) continue;
      rank = score;
      best = {...move, intent: effect === 'QUICK' ? 'QUICK' : 'STITCH'};
    }
  }
  return best;
}

function highest(hand, key, intent) {
  let slot = 0;
  for (let i = 1; i < hand.length; i++) {
    if (stats(hand[i])[key] > stats(hand[slot])[key]) slot = i;
  }
  return {...stitchCards(hand, slot, slot), intent};
}
