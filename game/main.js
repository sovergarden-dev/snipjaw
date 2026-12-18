import {previewClash,resolveClash} from './duel.js';
import {advanceDuel,retryDuel,startRun} from './campaign.js';
import {createTable} from './table.js';
import {el,makeSlots,showTable,showPrize} from './ui.js';

const randomSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const given=new URL(location.href).searchParams.get('seed');
const titleSeed=given===null?randomSeed():Number(given)>>>0;
let state=startRun(titleSeed), mode='title', head=1, body=0, cut=true, prefix='', busy=false;
const table=createTable(el('felt'));
function redraw() {
  const chosen=state.outcome?{head:-1,body:-1}:{head,body};
  const plain=state.last&&state.outcome?state.last:previewClash(state,head,body,false);
  const hit=state.outcome?state.last:cut?previewClash(state,head,body,true):plain;
  table.render(state,hit,chosen);showTable(state,mode,chosen,hit,plain);
  el('stage').dataset.turn=state.turn;el('stage').dataset.boss=state.stage;
  el('stage').dataset.phase=state.outcome||mode;
}
function reset(next,phase) {
  state=next;mode=phase;prefix='';head=phase==='title'?1:0;body=0;cut=phase==='title';busy=false;
  table.deal();redraw();el('primary').focus({preventScroll:true});
}
function select(i,part) {
  if(busy||state.outcome||!state.you.hand[i])return;
  if(part!=='Body')head=i;
  if(part!=='Head')body=i;
  prefix='';redraw();
}
makeSlots(select);
el('primary').onclick=()=>{
  if(busy||state.outcome)return;
  if(mode==='title'){mode='play';redraw();return;}
  busy=true;prefix='';el('stage').dataset.phase='clashing';table.clash();
  setTimeout(()=>{
    resolveClash(state,head,body,cut);cut=false;head=body=0;busy=false;redraw();
    if(state.outcome)el('next').focus({preventScroll:true});
  },matchMedia('(prefers-reduced-motion: reduce)').matches?90:520);
};
el('cut').onclick=()=>{if(!busy&&state.cut&&!state.outcome){cut=!cut;redraw();}};
el('rulesButton').onclick=()=>{if(!busy)el('rules').showModal();};
el('closeRules').onclick=()=>el('rules').close();
el('title').onclick=()=>{el('rules').close();reset(startRun(titleSeed),'title');};
el('fresh').onclick=()=>{el('rules').close();reset(startRun(randomSeed(),false),'play');};
el('next').onclick=()=>{
  if(state.outcome==='win'&&state.stage<2){showPrize(state);return;}
  reset(state.outcome==='win'?startRun(randomSeed(),false):retryDuel(state),'play');
};
for(const id of ['accept','skip'])el(id).onclick=()=>{el('reward').close();reset(advanceDuel(state,id==='accept'),'play');};
document.addEventListener('keydown',e=>{
  if(e.repeat||busy||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||state.outcome)return;
  const k=e.key.toLowerCase();
  if(k==='h'||k==='b')prefix=k;
  else if(/^[1-4]$/.test(k))select(Number(k)-1,prefix==='h'?'Head':prefix==='b'?'Body':'Whole');
  else if(k==='s')el('cut').click();
  else if(k==='escape'){prefix='';head=body=0;cut=false;redraw();}
  else return;
  e.preventDefault();
});
const fit=()=>el('hud').style.transform='scale('+el('stage').clientWidth/1280+')';
new ResizeObserver(fit).observe(el('stage'));fit();redraw();table.deal();
