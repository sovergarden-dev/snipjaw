import {stats} from './cards.js';
import {bosses,bossDeck} from './decks.js';
import {prizeSlot} from './campaign.js';
import {handX} from './table.js';
import {cardHalf} from './prints.js';

export const el=id=>document.getElementById(id);
export function makeSlots(select) {
  for(let i=0;i<4;i++){
    const slot=document.createElement('div');
    slot.className='slot';slot.style.left=handX(i)+'px';
    for(const part of ['Head','Whole','Body']){
      const button=document.createElement('button');
      button.className='pick'+part;button.onclick=()=>select(i,part);
      slot.append(button);
    }
    el('slots').append(slot);
  }
}
export function showTable(state,mode,selection,hit,plain) {
  const boss=bosses[state.stage], over=Boolean(state.outcome);
  el('boss').textContent=boss;
  el('bout').textContent='DUEL '+(state.stage+1)+' / 3';
  el('bossHP').textContent=state.foe.hp+' HP';
  el('hp').textContent=state.you.hp+' HP';
  el('intent').textContent=hit.intent;
  el('replyHint').textContent=!over && hit.intent==='RIPOSTE'?'Last hit blocked':'';
  el('primary').hidden=over;
  el('primary').textContent=mode==='title'?'START DUEL':'CLASH';
  const delta=(id,a,b)=>{el(id).innerHTML=hit.cut&&!over?'<i>'+a+' → </i>'+b:b;};
  delta('deal',plain.deal,hit.deal);delta('take',plain.take,hit.take);
  const cut=el('cut');cut.disabled=!state.cut||over;
  cut.setAttribute('aria-pressed',String(hit.cut));cut.querySelector('b').textContent=hit.cut?'CUT 1 → 0':'CUT '+state.cut;
  cut.querySelector('span').textContent=hit.cut?'PREVIEW':'TRY THE CUT';
  el('cutBlock').hidden=over;
  const odds=state.opening&&state.stage===0&&state.turn===1;
  el('odds').hidden=!odds;el('ruleOdds').textContent=odds?'Next attack 4 or 9 · Even odds':'';
  el('leftFoot').textContent=hit.player.head.animal+' / '+hit.player.body.animal;
  el('rightFoot').textContent=hit.enemy.head.animal+' / '+hit.enemy.body.animal;
  el('stitch').textContent=over?'FINAL HAND':hit.move.keep?'STITCH · HEAD '+(selection.head+1)+' + BODY '+(selection.body+1):'WHOLE CARD · '+(selection.head+1);
  el('turn').textContent='TURN '+state.turn+' / 9';
  el('turn').hidden=mode==='title';
  el('keepLabel').hidden=over;el('emptyKeep').hidden=Boolean(hit.move.keep)||over;
  [...el('slots').children].forEach((slot,i)=>{
    slot.hidden=over;const c=state.you.hand[i];if(!c)return;
    [...slot.children].forEach((btn,j)=>{
      const text=['Select head','Play whole card','Select body'][j]+' '+(i+1)+' · '+c.head.animal+' '+c.head.value+' ATK / '+c.body.animal+' '+c.body.value+' DEF';
      btn.setAttribute('aria-label',text);btn.title=text;
      if(j===1)btn.textContent=(i+1)+' · '+(c.head.animal===c.body.animal?c.head.animal:c.head.animal+' / '+c.body.animal);
    });
  });
  el('result').hidden=!over;
  if(over) {
    const win=state.outcome==='win', draw=state.outcome==='draw';
    el('stageLabel').textContent=boss+' · '+(state.stage+1)+'/3 · '+(win?'YOU '+state.you.hp:state.foe.hp)+' HP';
    el('result').querySelector('h2').textContent=draw?'DRAW':win?'YOU WIN':'YOU LOSE';
    const byHP=state.you.hp>0&&state.foe.hp>0;
    el('cause').textContent=draw?'TIED HP':byHP?'TURN 9 · HP':hit.cancelled?'QUICK · HIT FIRST':hit.intent==='RIPOSTE'&&!win?'RIPOSTE · '+hit.take:(win?hit.you.effect:hit.rival.effect)||'CLASH';
    el('score').textContent=(win?boss:'YOU')+' '+(win?state.foe.hp:state.you.hp)+' HP';
    el('next').textContent=draw?'REMATCH':win?(state.stage===2?'NEW RUN':'SPOILS'):'RETRY DUEL';
  }
}
export function showPrize(state) {
  const offer=el('offer');offer.replaceChildren();
  for(const [caption,c] of [['REPLACE',state.deck[prizeSlot(state)]],['TAKE',bossDeck(state.stage)[0]]]){
    const figure=document.createElement('figure'),name=document.createElement('figcaption'),score=stats(c);
    name.textContent=caption+' · '+c.head.animal;
    figure.append(name,cardHalf(c.head,true,score.atk,score.effect,false,true),cardHalf(c.body,false,score.def,score.effect,false,true));
    offer.append(figure);
  }
  el('reward').showModal();
}
