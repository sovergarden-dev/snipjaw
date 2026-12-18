import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advanceDuel, prizeSlot, retryDuel, startRun} from '../game/campaign.js';
import {chooseBastionReply, chooseCrownStitch, chooseRipperCard} from '../game/rivals.js';
import {previewClash, resolveClash} from '../game/duel.js';
import {stats,stitchCards} from '../game/cards.js';
import {bossDeck} from '../game/decks.js';

const oracle = [
  ['06:50','00:30','06:30','05:30'],
  ['16:72','12:50','16:52','15:51'],
  ['46:73','22:50','26:53','25:52'],
  ['16:52','10:30','16:32','15:31']
];
const branchScores = [[],[]];
let paths = 0;
function halves(s) {
  return [s.you,s.foe].flatMap(side=>[...side.hand,...side.pile,...side.discard].flatMap(c=>[c.head.id,c.body.id])).sort();
}
function checkSide(side, before, move, played, terminal) {
  assert.deepEqual(side.discard.at(-1),played);
  const expected=before.hand.slice();
  if(move.keep)expected[move.body]=move.keep;
  if(terminal)expected.splice(move.head,1);
  else expected[move.head]=before.pile[0];
  assert.deepEqual(side.hand,expected);
  assert.deepEqual(side.pile,before.pile.slice(terminal?0:1));
}
for(let branch=0;branch<=1;branch++) {
  for(let head=0;head<4;head++)for(let body=0;body<4;body++)for(let cut=0;cut<=1;cut++){
    const state=startRun(branch), before=structuredClone(state), ids=halves(state);
    assert.equal(new Set(ids).size,48);
    const first=previewClash(state,head,body,cut);
    const digits=oracle[head][body].split(':')[cut];
    assert.equal(String(first.deal)+first.take,digits);
    const hand=before.you.hand;
    assert.deepEqual(first.move.keep,head===body?null:{head:hand[body].head,body:hand[head].body});
    for(let i=0;i<4;i++)previewClash(state,i,body,!cut);
    assert.deepEqual(state,before);
    assert.deepEqual(resolveClash(state,head,body,cut),first);
    assert.equal(state.you.hp,16-first.take);assert.equal(state.foe.hp,14-first.deal);
    assert.equal(state.cut,1-cut);
    assert.deepEqual(halves(state),ids);
    checkSide(state.you,before.you,first.move,first.player,false);
    checkSide(state.foe,before.foe,before.intent,first.enemy,false);
    assert.equal(stats(state.intent.played).atk,branch===0?4:9);
    assert.deepEqual(retryDuel(state),before);
    let best=-Infinity;
    for(let h=0;h<4;h++)for(let b=0;b<4;b++)for(let c=0;c<=state.cut;c++){
      const next=structuredClone(state);
      const view=previewClash(next,h,b,c);
      assert.deepEqual(resolveClash(next,h,b,c),view);
      assert.deepEqual(halves(next),ids);
      assert.equal(next.cut,state.cut-c);
      const net=first.deal-first.take+view.deal-view.take;
      best=Math.max(best,net);paths++;
    }
    branchScores[branch].push(best);
  }
}
assert.equal(paths,1536);
const means=branchScores[0].map((a,i)=>(a+branchScores[1][i])/2);
const top=means.map((score,i)=>score===Math.max(...means)?i:null).filter(i=>i!==null);
assert.deepEqual(top,[1,9,26]);assert.equal(means[1],8.5);
for(const [i,light,heavy] of [[9,11,6],[1,11,6],[26,7,10]]){
  assert.equal(branchScores[0][i],light);assert.equal(branchScores[1][i],heavy);
}
const heavy=startRun(1);
const defense=resolveClash(heavy,3,1,false);
assert.equal(stats(defense.move.keep).effect,'QUICK');
assert.deepEqual([defense.you.atk,defense.you.def],[4,8]);
const reply=resolveClash(heavy,0,0,true);
assert.deepEqual([reply.deal,reply.take],[9,0]);
assert.equal(heavy.you.hp,16);
const cover=startRun(0);
const first=resolveClash(cover,1,0,true);
assert.deepEqual(stats(first.move.keep),{atk:2,def:8,effect:'SHELL'});
assert.deepEqual([cover.you.hp,cover.foe.hp],[14,7]);
const lightReply=resolveClash(cover,2,1,false);
assert.deepEqual([lightReply.deal,lightReply.take],[6,0]);

function speedFixture(playerQuick,foeQuick,turn=1) {
  const s=startRun(8);s.you.hp=s.foe.hp=1;s.turn=turn;
  for(const [side,quick] of [[s.you,playerQuick],[s.foe,foeQuick]]){
    const c=side.hand[0];
    side.hand[0]={head:{...c.head,value:7,suit:2},body:{...c.body,value:1,suit:quick?2:0}};
  }
  s.intent=chooseRipperCard([s.foe.hand[0]]);
  return s;
}
for(const [a,b,result,cancelled] of [[true,false,'win','rival'],[false,true,'loss','player'],[true,true,'draw',''],[false,false,'draw','']]){
  const state=speedFixture(a,b,9),before=structuredClone(state);
  const end=resolveClash(state,0,0,false);
  assert.equal(state.outcome,result);assert.equal(end.cancelled,cancelled);
  checkSide(state.you,before.you,end.move,end.player,true);
  checkSide(state.foe,before.foe,before.intent,end.enemy,true);
  assert.throws(()=>resolveClash(state,0,0,false));
}
for(const [hp,foe,outcome] of [[10,10,'draw'],[10,12,'loss'],[12,10,'win']]){
  const s=speedFixture(false,false,9);
  s.you.hp=hp;s.foe.hp=foe;resolveClash(s,0,0,false);assert.equal(s.outcome,outcome);
}
const campaign=startRun(27);
while(!campaign.outcome) {
  let best=null;
  for(let h=0;h<4;h++)for(let b=0;b<4;b++)for(let c=0;c<=campaign.cut;c++){
    const m=previewClash(campaign,h,b,c), net=m.deal-m.take;
    if(!best||net>best.net)best={net,h,b,c};
  }
  resolveClash(campaign,best.h,best.b,best.c);
}
assert.equal(campaign.outcome,'win');
const skipped=advanceDuel(campaign,false),taken=advanceDuel(campaign,true);
assert.deepEqual(skipped.deck,campaign.deck);
assert.deepEqual(taken.deck[prizeSlot(campaign)],bossDeck(0)[0]);
assert.equal(taken.deck.length,12);assert.equal(taken.cut,1);assert.equal(taken.you.hp,16);
assert.deepEqual(halves(taken),halves(retryDuel(taken)));assert.equal(new Set(halves(taken)).size,48);
assert.equal(chooseBastionReply(taken.foe.hand,true).intent,'RIPOSTE');
assert.equal(chooseBastionReply(taken.foe.hand,false).intent,'BRACE');
const testHand=bossDeck(2).slice(0,4);
const threat=chooseCrownStitch(testHand,3,4);
assert.equal(stats(threat.played).effect,'QUICK');
assert.deepEqual(threat.played,stitchCards(testHand,threat.head,threat.body).played);
assert.notDeepEqual(startRun(13,false).you.hand,startRun(13).you.hand);
console.log('32/32 opening moves on each branch. 768 + 768 two-turn paths. Only B, A, C lead at +8.5. A +11/+6, B +11/+6, C +7/+10. Campaign, intent, ownership, speed, HP and retry checks passed.');

function beforeFinalClash(shot) {
  let state=startRun(shot.seed);
  for(const action of shot.inputs.slice(0,-1)){
    if(Array.isArray(action))resolveClash(state,...action);
    else if(action==='skip'||action==='accept')state=advanceDuel(state,action==='accept');
  }
  return state;
}
const [,winShot,lossShot]=JSON.parse(readFileSync(new URL('../shots.json',import.meta.url),'utf8'));
const crown=beforeFinalClash(winShot);
assert.deepEqual([crown.stage,crown.turn,crown.you.hp,crown.foe.hp],[2,8,5,1]);
const quick=resolveClash(crown,...winShot.inputs.at(-1));
assert.deepEqual([quick.player.head.animal,quick.player.body.animal,quick.you.effect,quick.you.atk,quick.you.def],['Finch','Cat','QUICK',3,3]);
assert.deepEqual([quick.deal,quick.take,quick.cancelled,quick.cancelledDamage,crown.you.hp,crown.foe.hp],[1,0,'rival',6,5,0]);

const pre=beforeFinalClash(lossShot), last=lossShot.inputs.at(-1);
assert.deepEqual([pre.stage,pre.turn,pre.you.hp,pre.foe.hp,pre.cut,pre.intent.intent],[1,6,5,7,1,'RIPOSTE']);
assert.deepEqual([pre.last.player.head.animal,pre.last.you.atk,pre.last.enemy.body.animal,pre.last.rival.def,pre.last.deal],['Fawn',5,'Pangolin',6,0]);
const lost=structuredClone(pre), saved=structuredClone(pre);
const realHit=resolveClash(lost,...last);
const cutHit=resolveClash(saved,last[0],last[1],true);
assert.deepEqual([realHit.deal,realHit.take,lost.you.hp,lost.foe.hp,lost.cut,lost.missedCutWin],[0,5,0,7,1,true]);
assert.deepEqual([cutHit.deal,cutHit.take,cutHit.you.atk,cutHit.you.def,cutHit.rival.atk,cutHit.rival.def,saved.you.hp,saved.foe.hp],[7,0,9,2,2,2,5,0]);
assert.deepEqual(halves(lost),halves(pre));assert.deepEqual(retryDuel(lost),retryDuel(pre));
assert.equal(Boolean(saved.missedCutWin),false);
for(const [hp,turn,alternative] of [[8,6,''],[12,9,'draw'],[13,9,'loss']]){
  const actual=structuredClone(pre);actual.foe.hp=hp;actual.turn=turn;
  const other=structuredClone(actual);
  resolveClash(actual,...last);resolveClash(other,last[0],last[1],true);
  assert.equal(actual.outcome,'loss');assert.equal(other.outcome,alternative);
  assert.equal(actual.missedCutWin,false);
}
const exhausted=structuredClone(pre);exhausted.cut=0;
resolveClash(exhausted,...last);
assert.equal(exhausted.outcome,'loss');assert.equal(Boolean(exhausted.missedCutWin),false);
let differentPair=false;
for(let h=0;h<4;h++)for(let b=0;b<4;b++){
  const actual=structuredClone(pre), other=structuredClone(pre);
  resolveClash(actual,h,b,false);resolveClash(other,h,b,true);
  if(actual.outcome==='loss' && other.outcome!=='win'){
    assert.equal(actual.missedCutWin,false);
    differentPair=true;
  }
}
assert.ok(differentPair,'A winning cut using a different pair must not qualify');
const enemyQuick=speedFixture(false,true);
assert.equal(resolveClash(enemyQuick,0,0,false).cancelledDamage,6);
const harmless=speedFixture(true,false);
harmless.you.hand[0].body.value=9;
const skippedHit=resolveClash(harmless,0,0,false);
assert.equal(skippedHit.cancelled,'rival');assert.equal(skippedHit.cancelledDamage,0);
console.log('CROWN: 1 first, 6 canceled. BASTION: 0/7 actual, 5/0 with CUT. Same-pair, survival, draw, loss, spent-cut and zero-damage negatives passed.');
