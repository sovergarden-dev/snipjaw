import {startRun,advanceDuel} from '../game/campaign.js';
import {previewClash,resolveClash} from '../game/duel.js';
import {stats} from '../game/cards.js';

function play(seed,trial,policy) {
  let random=(seed*173+trial*3151+19)>>>0;
  function noise(){random=(Math.imul(random,1664525)+1013904223)>>>0;return random/4294967296;}
  let s=startRun(seed), inputs=['primary'], finals=[];
  while(true) {
    let best=-Infinity, pick;
    const worst=s.stage===1 && trial%4===2 || trial%19===18;
    const sign=worst?-1:1;
    const locked=structuredClone(s.intent);
    for(let h=0;h<s.you.hand.length;h++)for(let b=0;b<s.you.hand.length;b++)for(let c=0;c<=s.cut;c++){
      if(s.stage===0&&s.turn===1&&policy!==undefined&&Boolean(c)!==policy)continue;
      const r=previewClash(s,h,b,c);
      const carry=r.move.keep?stats(r.move.keep).def*.1:0;
      const value=sign*(Math.min(s.foe.hp,r.deal)-Math.min(s.you.hp,r.take)*1.12+carry+(r.deal>=s.foe.hp?4:0))-c*.4+noise()*(trial%6);
      if(value>best){best=value;pick=[h,b,c];}
    }
    const hp=s.you.hp, prev=s.last;
    const r=resolveClash(s,...pick);
    inputs.push(pick);
    if(!s.outcome)continue;
    const lethalReply=r.rival.atk-r.you.def>=hp;
    finals.push({stage:s.stage,outcome:s.outcome,turn:s.turn,intent:r.intent,deal:r.deal,take:r.take,you:s.you.hp,foe:s.foe.hp,cancel:r.cancelled,lethalReply,blocked:prev?.deal===0,cross:locked.head!==locked.body,inputs:inputs.slice()});
    if(s.outcome!=='win'||s.stage===2)return finals;
    const take=trial%3!==0;
    inputs.push('next',take?'accept':'skip');
    s=advanceDuel(s,take);
  }
}
const wins=[0,0,0],losses=[0,0,0];
let crown, bastion, crownQuality=-1,bastionQuality=-1;
search: for(let trial=0;trial<120;trial++)for(let seed=0;seed<12;seed++){
  const endings=play(seed,trial);
  for(const end of endings){
    if(end.outcome==='win')wins[end.stage]++;
    if(end.outcome==='loss')losses[end.stage]++;
    const quality=Number(end.cancel==='rival')*4+Number(end.lethalReply)*2+Number(!end.foe);
    if(end.outcome==='win'&&end.stage===2&&quality>crownQuality){crown={seed,...end};crownQuality=quality;}
    const counter=Number(end.intent==='RIPOSTE'&&end.blocked)*4+Number(!end.you)*2+Number(end.take>=5);
    if(end.outcome==='loss'&&end.stage===1&&counter>bastionQuality){bastion={seed,...end};bastionQuality=counter;}
  }
  if(crownQuality===7&&bastionQuality===7&&wins.every(Boolean)&&losses.every(Boolean))break search;
  if(trial===119&&seed===11&&!crown)throw new Error('No tournament win');
}
console.log('Full duels, player wins/losses by rival:',wins,losses);
for(const immediate of [true,false]){
  const records=Array.from({length:24},(_,seed)=>play(seed,1,immediate)[0]);
  console.log('RIPPER first-turn CUT =',immediate,'wins / 24',records.filter(e=>e.outcome==='win').length);
}
console.log('CROWN',JSON.stringify(crown));
console.log('BASTION',JSON.stringify(bastion));
