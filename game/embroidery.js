const ink = '#272128';
const coats = {Wolf:'#5a6471',Hare:'#eee0c5',Fox:'#d8884e',Goat:'#c2a184',Cat:'#809b93',Pangolin:'#438080',Moth:'#d69b47',Ram:'#a97868',Owl:'#bb895b',Bear:'#a87652',Finch:'#e4b361',Mole:'#9f7784',Lynx:'#b88859',Hound:'#a77e6c',Fawn:'#c99978'};
export const dyes = ['#b6423d','#237d79','#be8a25'];

function shape(g, path, fill, width = 3, edge = ink) {
  const p = new Path2D(path);
  g.fillStyle = fill;
  g.fill(p);
  if (width) { g.strokeStyle = edge; g.lineWidth = width; g.stroke(p); }
}
function oval(g,x,y,rx,ry,fill,edge=ink,width=3) {
  g.beginPath(); g.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  g.fillStyle=fill; g.fill();
  if(width) {g.strokeStyle=edge; g.lineWidth=width; g.stroke();}
}
function seam(g,path,color='#f2dbac') {
  g.save(); g.strokeStyle=color; g.lineWidth=2.1; g.setLineDash([4,4]); g.stroke(new Path2D(path)); g.restore();
}
function eye(g,x,y,r) {
  oval(g,x+1,y+2,r+1,r+1,'#775c4f',ink,1.5);
  oval(g,x,y,r,r,'#35333a','#eee0c4',1.2);
  g.strokeStyle='#e9cf98'; g.lineWidth=1.8;
  g.beginPath(); g.moveTo(x-r*.42,y-r*.4);g.lineTo(x+r*.42,y+r*.4);g.moveTo(x+r*.42,y-r*.4);g.lineTo(x-r*.42,y+r*.4);g.stroke();
}
export function drawSuit(g, suit, x,y,size) {
  g.save(); g.translate(x,y);g.scale(size/24,size/24);
  if(suit===0) {
    shape(g,'M-10 -6 L-6 -10 L0 -4 L6 -10 L10 -6 L4 0 L10 6 L6 10 L0 4 L-6 10 L-10 6 L-4 0Z',dyes[0],2);
  } else if(suit===1) {
    shape(g,'M-11 0 L-6 -10 L6 -10 L11 0 L6 10 L-6 10Z',dyes[1],2);
    oval(g,-3,0,1.7,2,'#fbdfac',ink,0);oval(g,3,0,1.7,2,'#fbdfac',ink,0);
  } else shape(g,'M1 -12 L10 -12 L4 -2 L10 -2 L-5 13 L-2 3 L-10 3Z','#ebbb4e',2);
  g.restore();
}
export function drawHead(g, animal) {
  const fur=coats[animal];
  g.save();g.lineJoin='round';g.lineCap='round';
  if(animal==='Fox'){
    shape(g,'M-27 0 L-39 -18 L-57 -40 L-42 -42 L-53 -59 L-41 -61 L-48 -111 L-15 -83 Q-1 -88 13 -84 L36 -107 L31 -65 Q36 -49 51 -39 L73 -31 Q57 -19 31 -18 L24 0Z',fur);
    shape(g,'M-43 -102 L-35 -74 L-21 -81Z','#392d32',1.4);
    shape(g,'M19 -79 L31 -96 L26 -73Z','#51373a',1.4);
    shape(g,'M-47 -47 L-26 -40 L-32 -49 Q-3 -43 6 -28 Q29 -32 66 -30 Q47 -14 24 -13 L20 0 L-19 0Z','#fff0c8',2);
    shape(g,'M60 -35 L76 -32 L68 -25 L61 -27Z','#28242a');
    eye(g,15,-54,7);eye(g,-26,-60,5);
    seam(g,'M-33 -72 Q-8 -84 6 -62 M-23 -8 L-12 -19','#684532');
  } else if(animal==='Wolf'||animal==='Hound'||animal==='Lynx') {
    shape(g,'M-41 0 L-53 -17 L-43 -20 L-59 -37 L-46 -38 L-51 -62 L-36 -59 L-44 -111 Q-29 -108 -10 -83 L4 -84 L23 -109 L29 -73 Q46 -63 42 -47 L68 -42 Q78 -36 70 -23 L49 -6 L34 -5 L29 0Z',fur);
    shape(g,'M-38 -103 L-29 -78 L-17 -83Z','#c99b88',1.5);
    shape(g,'M11 -82 L22 -100 L22 -80Z','#c99b88',1.5);
    shape(g,'M-42 -41 Q-13 -39 6 -57 Q15 -33 46 -41 L66 -37 L58 -20 L39 -8 L29 0 L-21 0Z',animal==='Wolf'?'#cdc4ad':'#f2d5a6',2);
    shape(g,'M7 -29 Q28 -17 61 -36 Q57 -14 32 -9 Q20 -8 7 -29Z','#4f302d');
    for(let i=0;i<3;i++)shape(g,'M'+(18+i*14)+' -25 l11 -2 l-5 '+(i===1?12:20)+'Z','#fff4d7',1.5);
    shape(g,'M51 -46 Q65 -51 75 -40 L70 -29 Q55 -28 51 -41Z','#27272c',2);
    eye(g,12,-57,9);eye(g,-24,-57,6.5);
    seam(g,'M-36 -70 Q-10 -76 0 -61 M-34 -9 Q-11 -25 -2 -45','#f3ca9a');
    shape(g,'M-5 -69 L24 -72 L22 -67 L0 -62Z','#333139',1);
  } else if(animal==='Hare') {
    shape(g,'M-30 0 Q-54 -10 -50 -43 Q-47 -60 -31 -62 Q-61 -111 -41 -130 Q-29 -139 -10 -70 L-3 -68 Q-6 -122 12 -137 Q30 -144 24 -111 L15 -64 Q39 -58 44 -37 Q59 -21 49 -14 Q40 -7 30 -7 L25 0Z',fur);
    shape(g,'M-36 -119 Q-30 -119 -16 -72 Q-25 -74 -36 -109Z','#c9918b',1);
    shape(g,'M9 -77 Q5 -108 17 -128 Q23 -115 13 -79Z','#c9918b',1);
    oval(g,25,-22,16,12,'#f6e5c7',ink,1.5);
    eye(g,-18,-42,9);eye(g,19,-44,6);
    shape(g,'M33 -33 Q45 -36 47 -29 L40 -23Z','#764d48',2);
    seam(g,'M-35 -55 Q-8 -50 -5 -20 L-12 -2','#9c7465');
    shape(g,'M22 -12 L29 -13 L28 -3 L22 -4Z','#fff7dc',1.2);
  } else if(animal==='Moth') {
    shape(g,'M-5 -42 Q-66 -117 -77 -91 Q-83 -62 -57 -35 Q-80 -19 -59 -9 Q-27 1 -6 -17 L7 -17 Q36 5 61 -12 Q80 -28 55 -39 Q85 -73 73 -95 Q48 -107 5 -43Z','#ce994c');
    for(const sign of [-1,1]) {g.save();g.scale(sign,1);oval(g,44,-67,16,21,'#74536c','#f0d69d',3);oval(g,44,-67,6,9,'#e8b45d');seam(g,'M14 -32 Q35 -19 56 -18');g.restore();}
    oval(g,0,-34,20,32,'#e7ca89');eye(g,-10,-42,6);eye(g,10,-42,6);
    shape(g,'M-16 -65 L-24 -90 L-10 -81 L0 -99 L11 -80 L24 -90 L15 -65Z','#dfb756');
  } else if(animal==='Pangolin') {
    shape(g,'M-45 0 Q-62 -25 -49 -54 Q-35 -91 -2 -91 Q27 -88 39 -58 L61 -40 Q71 -30 58 -23 L35 -20 L24 0Z',fur);
    for(let i=0;i<4;i++) for(let j=0;j<2;j++) {g.save();g.translate(-37+i*13,-50-j*16-Math.sin(i*.8)*10);shape(g,'M-10 -3 Q-3 -14 8 -10 L6 -1 L-6 8Z',j?'#638e89':'#80aba0',1.6);g.restore();}
    eye(g,24,-49,8);oval(g,57,-35,7,5,ink);seam(g,'M-35 -13 Q-7 -18 9 -37');
  } else if(animal==='Finch'){
    shape(g,'M-30 0 Q-45 -18 -46 -42 Q-52 -75 -22 -85 L-36 -93 Q-11 -96 1 -84 Q27 -85 37 -58 L42 -40 Q39 -14 22 0Z',fur);
    shape(g,'M-40 -40 Q-7 -26 21 -53 Q37 -29 19 0 L-25 0Z','#f4dfb4',2);
    shape(g,'M26 -50 L60 -40 L29 -32Z','#7b4538',2);
    eye(g,14,-60,9);eye(g,-26,-57,6);
    seam(g,'M-36 -67 Q-9 -83 6 -65 M-19 -5 L-9 -20','#715545');
  } else {
    if(animal==='Goat'||animal==='Ram'||animal==='Fawn') {
      shape(g,'M-27 -58 Q-62 -81 -46 -110 Q-40 -84 -17 -77Z','#d2ad75');shape(g,'M12 -66 Q40 -92 32 -112 Q52 -84 31 -64Z','#d2ad75');
    }
    if(animal==='Bear'||animal==='Mole') {oval(g,-34,-66,15,16,fur);oval(g,30,-67,14,15,fur);}
    shape(g,'M-34 0 Q-44 -17 -42 -39 L-50 -76 L-24 -66 Q-5 -78 17 -68 L42 -80 L38 -49 Q56 -18 29 -5 L24 0Z',fur);
    oval(g,9,-24,25,16,'#e3c8a4',ink,1.5);eye(g,-18,-48,8);eye(g,20,-49,7);
    shape(g,'M-1 -33 Q5 -38 14 -32 L8 -25Z','#5f4742',1.7);seam(g,'M-30 -59 Q-9 -55 -5 -33 L-13 -2');
  }
  g.restore();
}

export function drawBody(g, animal, suit) {
  const fur=coats[animal];
  if(['Wolf','Fox','Cat','Lynx','Hound'].includes(animal)){
    shape(g,'M23 47 Q56 43 49 16 Q70 24 67 49 Q65 65 34 66Z',fur);
    shape(g,'M49 16 Q60 17 64 33 L58 30 L57 36 L51 30Z',animal==='Fox'?'#fff0cc':'#4c4b50',1.6);
  }
  if(animal==='Hare')oval(g,38,50,18,18,'#f0dfc1','#725e52',2);
  if(animal==='Moth'){
    shape(g,'M-20 12 Q-82 -14 -63 24 Q-62 45 -40 52 L0 22 L35 49 Q63 52 66 11 Q60 -6 20 9Z','#cc9c62');
    seam(g,'M-57 10 Q-50 29 -28 31 M26 27 Q45 22 58 8','#795768');
  }
  shape(g,'M-28 0 L26 0 Q48 9 51 35 Q50 44 38 41 L32 31 L34 64 Q30 77 15 73 L5 66 L-9 69 Q-23 82 -34 69 L-35 36 Q-54 52 -56 36 Q-52 12 -28 0Z',fur);
  const patch=animal==='Wolf'?'#525962':animal==='Hare'?'#c99982':animal==='Fox'?'#c68358':'#8c8467';
  shape(g,'M-32 4 Q-22 14 -15 15 L-23 28 L-40 18Z',patch,1.4);
  seam(g,'M-34 9 L-23 18 L-25 24','#ffdfae');
  seam(g,'M27 11 L40 20 M-25 64 Q-19 67 -13 64','#645146');
  shape(g,'M-21 8 Q-4 15 15 7 L25 46 Q5 63 -19 48Z',dyes[suit],2);
  seam(g,'M-17 13 Q0 19 12 12 L20 44 Q4 56 -15 45Z');
  seam(g,'M-38 16 Q-31 19 -29 34 M22 58 L26 69','#5a4842');
  drawSuit(g,suit,0,31,19);
}
