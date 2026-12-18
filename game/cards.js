export function stitchCards(hand, head, body) {
  return {
    played: {head: hand[head].head, body: hand[body].body},
    keep: head === body ? null : {head: hand[body].head, body: hand[head].body},
    head, body
  };
}

export function swapHeads(player, rival) {
  return [{head: rival.head, body: player.body}, {head: player.head, body: rival.body}];
}

export function stats(card) {
  const {head, body} = card;
  const effect = head.suit === body.suit ? ['BITE', 'SHELL', 'QUICK'][head.suit] : '';
  return {atk: head.value + (effect === 'BITE' ? 2 : 0), def: body.value + (effect === 'SHELL' ? 2 : 0), effect};
}

export function finishHand(side, move, played, draw) {
  side.discard.push(played);
  if (move.keep) side.hand[move.body] = move.keep;
  const next = draw && side.pile.shift();
  if (next) side.hand[move.head] = next;
  else side.hand.splice(move.head, 1);
}
