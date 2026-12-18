import {drawHead, drawBody, drawSuit, dyes} from './embroidery.js';

export function surface(w,h,paint,scale=2) {
  const canvas=document.createElement('canvas');
  canvas.width=w*scale;canvas.height=h*scale;
  const g=canvas.getContext('2d');
  g.scale(scale,scale);g.lineJoin='round';g.lineCap='round';
  paint(g);
  return canvas;
}
function label(g,str,x,y,size,color,align='left',face='Georgia') {
  g.font='bold '+size+'px '+face;g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y);
}
function noise(g,w,h,count,color) {
  let seed=41;
  const n=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  g.fillStyle=color;
  for(let i=0;i<count;i++) g.fillRect(n()*w,n()*h,1+n()*2,.7);
}
export function cardHalf(part,upper,score,effect,selected,large) {
  const w=240,h=upper?169:143;
  return surface(w,h,g=>{
    const shade=g.createLinearGradient(0,0,w,h);
    shade.addColorStop(0,'#fff0c9');shade.addColorStop(1,upper?'#e8cc98':'#d6bb90');
    g.fillStyle=shade;g.fillRect(0,0,w,h);
    g.strokeStyle='#8b6647';g.lineWidth=2;g.strokeRect(5,upper?5:-5,w-10,h);
    noise(g,w,h,1850,'rgba(67,38,21,.1)');
    g.save();
    const centerX=148;
    if(upper) {
      g.translate(centerX,h-3);
      const k=part.animal==='Hare'?1.08:1.22;
      g.scale(k*(large?.94:.80),k);drawHead(g,part.animal);
    } else {
      g.translate(centerX,0);g.scale(large?1.18:.98,1.22);drawBody(g,part.animal,part.suit);
    }
    g.restore();
    const ink='#322a27';
    label(g,upper?'ATK':'DEF',16,upper?34:37,large?25:28,ink,'left','Arial');
    label(g,String(score),14,upper?92:95,66,ink);
    drawSuit(g,part.suit,33,upper?123:119,32);
    if(upper) {
      label(g,part.animal.toUpperCase(),w-12,20,15,ink,'right','Georgia');
      if(score!==part.value) label(g,part.value+' + 2',16,160,19,ink,'left','Arial');
    } else {
      const tag=effect || part.animal.toUpperCase();
      g.fillStyle=effect?dyes[{BITE:0,SHELL:1,QUICK:2}[effect]]:'#5d4a3e';
      g.beginPath();g.roundRect(76,103,144,32,5);g.fill();
      label(g,tag,148,127,24,'#fff6db','center','Georgia');
      if(score!==part.value) label(g,part.value+'+2',42,94,15,ink,'left','Arial');
    }
    if(selected) {g.strokeStyle='#f79d4a';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);g.strokeStyle='#482f28';g.lineWidth=2;g.strokeRect(9,9,w-18,h-18);}
    g.strokeStyle='#655041';g.lineWidth=2;g.setLineDash([6,5]);
    g.beginPath();g.moveTo(8,upper?h-3:4);g.lineTo(w-8,upper?h-3:4);g.stroke();
  });
}
export function backPrint(stage) {
  return surface(90,114,g=>{
    g.fillStyle='#dec9a0';g.fillRect(0,0,90,114);
    g.fillStyle=['#833e43','#306865','#795538'][stage];g.fillRect(4,4,82,106);
    g.strokeStyle='#c78268';g.lineWidth=1;
    for(let i=-110;i<160;i+=12){g.beginPath();g.moveTo(i,6);g.lineTo(i+75,108);g.moveTo(i,108);g.lineTo(i+75,6);g.stroke();}
    g.fillStyle='#342d35';g.strokeStyle='#e0bf85';g.lineWidth=2;
    g.beginPath();g.moveTo(45,14);g.lineTo(71,56);g.lineTo(45,99);g.lineTo(19,56);g.closePath();g.fill();g.stroke();
    g.translate(45,65);g.scale(.30,.30);drawHead(g,['Wolf','Pangolin','Moth'][stage]);
  });
}
export function feltPrint(stage) {
  return surface(1280,800,g=>{
    const felt=g.createRadialGradient(525,300,75,650,400,800);
    felt.addColorStop(0,['#31574f','#385c64','#61553e'][stage]);felt.addColorStop(.66,['#173b37','#203e49','#3c4337'][stage]);felt.addColorStop(1,'#132b2b');
    g.fillStyle=felt;g.fillRect(0,0,1280,800);
    noise(g,1280,800,95000,'rgba(230,223,167,.09)');
    const border=(x,y,w,h,color,width)=>{g.strokeStyle=color;g.lineWidth=width;g.strokeRect(x,y,w,h);};
    border(7,7,1266,786,'#563d34',14);border(16,16,1248,768,'#bb9667',2);border(21,21,1238,758,'#897552',1);
    for(const x of [26,1254])for(const y of [26,774]){
      g.save();g.translate(x,y);g.scale(x<100?1:-1,y<100?1:-1);g.strokeStyle='#be9e6c';g.lineWidth=2;
      g.stroke(new Path2D('M0 42 Q1 10 33 2 M2 29 Q27 29 28 4 M0 0 L10 4 L4 10Z'));g.restore();
    }
    for(const y of [125,535]) {
      g.strokeStyle='#9e8d69';g.setLineDash([5,5]);g.lineWidth=1;g.beginPath();g.moveTo(33,y);g.lineTo(1247,y);g.stroke();g.setLineDash([]);
    }
    g.strokeStyle='rgba(214,195,143,.14)';g.lineWidth=2;
    for(const r of [140,145,163]) {g.beginPath();g.arc(640,321,r,0,Math.PI*2);g.stroke();}
    for(let i=0;i<36;i++){g.save();g.translate(640,321);g.rotate(i*Math.PI/18);g.fillStyle='rgba(214,195,143,.18)';g.fillRect(153,-1,10,2);g.restore();}
  },1);
}
