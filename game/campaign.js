import {lockIntent} from './duel.js';
import {playerDeck, bossDeck, shuffled} from './decks.js';

export function advanceDuel(state, take) {
  if (state.outcome !== 'win' || state.stage === 2) throw new Error('No prize');
  const deck = state.deck.slice();
  if (take) deck[prizeSlot(state)] = bossDeck(state.stage)[0];
  return dealDuel(deck, state.seed, state.stage + 1, state.opening);
}

export function prizeSlot(state) { return state.stage === 0 ? 5 : 6; }
export function retryDuel(state) { return dealDuel(state.deck, state.seed, state.stage, state.opening); }
export function startRun(seed, opening = true) { return dealDuel(playerDeck(), seed >>> 0, 0, opening); }

function dealDuel(deck, seed, stage, opening) {
  const boss = bossDeck(stage);
  const s = (seed + stage * 709) >>> 0;
  function order(cards, enemy) {
    if (stage || !opening) return shuffled(cards, s ^ (enemy ? 37819 : 5167));
    const next = enemy && (seed & 1) ? 5 : 4;
    return [...cards.slice(0, 4), cards[next], ...shuffled(cards.slice(4).filter(c => c !== cards[next]), s)];
  }
  function side(cards, hp) { return {hand: cards.slice(0, 4), pile: cards.slice(4), discard: [], hp}; }
  const state = {stage, seed, deck: deck.slice(), opening, turn: 1, cut: 1, outcome: '', last: null,
    you: side(order(deck, false), 16), foe: side(order(boss, true), 14 + 2 * stage)};
  state.intent = lockIntent(state);
  return state;
}
