import {stitchCards, swapHeads, finishHand, stats} from './cards.js';
import {chooseRipperCard, chooseBastionReply, chooseCrownStitch} from './rivals.js';

export function previewClash(state, head, body, cut) {
  const move = stitchCards(state.you.hand, head, body);
  const pair = [move.played, state.intent.played];
  const [player, enemy] = cut && state.cut ? swapHeads(...pair) : pair;
  const you = stats(player), rival = stats(enemy);
  let deal = Math.max(0, you.atk - rival.def);
  let take = Math.max(0, rival.atk - you.def);
  let cancelled = '';
  if (you.effect === 'QUICK' && rival.effect !== 'QUICK' && deal >= state.foe.hp) {
    take = 0;
    cancelled = 'rival';
  }
  if (rival.effect === 'QUICK' && you.effect !== 'QUICK' && take >= state.you.hp) {
    deal = 0;
    cancelled = 'player';
  }
  return {move, player, enemy, you, rival, deal, take, cancelled, cut: Boolean(cut && state.cut), intent: state.intent.intent};
}

export function resolveClash(state, head, body, cut) {
  if (state.outcome) throw new Error('Duel is over');
  const hit = previewClash(state, head, body, cut);
  state.you.hp = Math.max(0, state.you.hp - hit.take);
  state.foe.hp = Math.max(0, state.foe.hp - hit.deal);
  if (hit.cut) state.cut = 0;
  const done = !state.you.hp || !state.foe.hp || state.turn === 9;
  finishHand(state.you, hit.move, hit.player, !done);
  finishHand(state.foe, state.intent, hit.enemy, !done);
  state.last = hit;
  if (done) state.outcome = ['loss', 'draw', 'win'][Math.sign(state.you.hp - state.foe.hp) + 1];
  else {
    state.turn++;
    state.intent = lockIntent(state);
  }
  return hit;
}

export function lockIntent(state) {
  if (state.stage === 0) return chooseRipperCard(state.foe.hand);
  if (state.stage === 1) return chooseBastionReply(state.foe.hand, state.last?.deal === 0 && !state.last?.cancelled);
  return chooseCrownStitch(state.foe.hand, state.last?.you.def ?? 3, state.you.hp);
}
