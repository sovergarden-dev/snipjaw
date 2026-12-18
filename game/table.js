import * as T from './vendor/three.module.min.js';
import {stats} from './cards.js';
import {surface, cardHalf, backPrint, feltPrint} from './prints.js';

const gold='#c19852';
export const handX=i=>51+218*i;
export function createTable(canvas) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-640,640,400,-400,1,2800);
  camera.position.z=1400;
  const table=new T.Group();table.rotation.x=.265;table.scale.y=1/Math.cos(.265);scene.add(table);
  scene.add(new T.HemisphereLight('#fff5d6','#61463b',2.3));
  const key=new T.DirectionalLight('#ffdeb4',2.7);key.position.set(-300,420,520);scene.add(key);
  const board=new T.Group(), pieces=new T.Group();table.add(board,pieces);
  let stage=-1, time=0, actionAt=-10, dealingAt=0, swapAt=-10, moving=[], held=[], scissors, blades=[], swapping=false, previousTurn='';
  const textures=new Map();
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function material(color,metalness=0){return new T.MeshStandardMaterial({color,metalness,roughness:metalness?.34:.89});}
  function map(key,paint) {
    if(!textures.has(key)){
      const texture=new T.CanvasTexture(paint());texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;textures.set(key,texture);
    }
    return new T.MeshBasicMaterial({map:textures.get(key)});
  }
  function place(group,geometry,mat,x,y,z) {
    const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);group.add(mesh);return mesh;
  }
  function box(group,w,h,d,mat,x,y,z) {return place(group,new T.BoxGeometry(w,h,d),mat,x,y,z);}
  function plane(group,w,h,mat,x,y,z) {return place(group,new T.PlaneGeometry(w,h),mat,x,y,z);}
  function screen(group,x,y,z) {group.position.set(x-640,400-y,z);return group;}
  function clear(group) {
    group.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose();});
    group.clear();
  }
  function thread(group,points,color,r=.95) {
    const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)));
    return place(group,new T.TubeGeometry(curve,24,r,5,false),material(color),0,0,0);
  }
  const shadowTexture=surface(160,160,g=>{
    const s=g.createRadialGradient(80,80,14,80,80,80);s.addColorStop(0,'rgba(7,10,10,.75)');s.addColorStop(.8,'rgba(7,10,10,.35)');s.addColorStop(1,'rgba(7,10,10,0)');g.fillStyle=s;g.fillRect(0,0,160,160);
  },1);
  function shadow(group,w,h) {
    const mat=map('shadow',()=>shadowTexture);mat.transparent=true;mat.depthWrite=false;
    plane(group,w*1.38,h*1.23,mat,3,-6,-3);
  }
  function card(card,x,y,w,h,selected=[],large=false,tilt=0) {
    const root=screen(new T.Group(),x+w/2,y+h/2,7);pieces.add(root);root.rotation.z=tilt;
    const score=stats(card),hh=h*.54;
    shadow(root,w,h);
    for(const [upper,height,cy] of [[true,hh,(h-hh)/2],[false,h-hh,-hh/2]]) {
      const part=upper?card.head:card.body, active=selected.includes(upper?'head':'body');
      const side=new T.Group();side.position.y=cy;root.add(side);
      box(side,w,height-2,4,material('#8d7050'),0,-1,0);
      const value=upper?score.atk:score.def;
      const stamp=[part.id,upper,value,score.effect,active,large].join('/');
      plane(side,w-2,height-2,map(stamp,()=>cardHalf(part,upper,value,score.effect,active,large)),0,0,2.15);
      if(large && upper) moving.push({side,cy,left:x<640});
    }
    if(large) for(let i=0;i<10;i++){
      const sx=-w*.44+i*w*.096;
      thread(root,[[sx,-h*.04-3,3],[sx+2,-h*.04,5],[sx+4,-h*.04+3,3]],'#e2ca98',.75);
    }
    return root;
  }
  function shears(isCut) {
    scissors=screen(new T.Group(),640,304,21);pieces.add(scissors);scissors.rotation.z=-.30;scissors.scale.setScalar(1.16);
    blades=[];
    for(const side of [-1,1]){
      const jaw=new T.Group();scissors.add(jaw);blades.push(jaw);
      const shape=new T.Shape();shape.moveTo(-4,-5);shape.quadraticCurveTo(-12,36,-2,98);shape.quadraticCurveTo(9,59,6,5);shape.lineTo(7,-29);shape.lineTo(2,-37);shape.lineTo(-3,-25);shape.closePath();
      place(jaw,new T.ExtrudeGeometry(shape,{depth:4,bevelEnabled:true,bevelSize:1.5,bevelThickness:1.5,bevelSegments:2,steps:1}),material(side<0?'#d8c393':'#ddcaa7',.58),0,0,side);
      thread(jaw,[[-3,11,7],[0,47,7],[-2,89,7]],'#f3e0ad',1.25);
      const ring=place(jaw,new T.TorusGeometry(17,4.8,12,48),material(gold,.65),4,-40,1);ring.scale.set(.82,1.38,1);
    }
    place(scissors,new T.SphereGeometry(7,16,10),material('#e6b964',.72),0,0,7);
    if(isCut) for(const dir of [-1,1]) {
      const line=screen(new T.Group(),640,318,15);pieces.add(line);
      thread(line,[[-dir*137,-16,1],[-dir*66,dir*18,1],[0,19,1],[dir*69,dir*37,1],[dir*158,dir*11-3,1]],dir<0?'#ffcd83':'#ed9c79',1.8);
      thread(line,[[dir*146,dir*11+4,1],[dir*158,dir*11-3,1],[dir*147,dir*11-9,1]],'#ffcc94',2);
    }
  }
  function crown(fallen) {
    const root=screen(new T.Group(),fallen?819:917,fallen?172:148,30);root.rotation.z=fallen?-.64:.035;pieces.add(root);
    const s=new T.Shape();s.moveTo(-31,0);s.lineTo(-38,36);s.lineTo(-15,21);s.lineTo(0,45);s.lineTo(17,20);s.lineTo(34,35);s.lineTo(27,0);s.closePath();
    place(root,new T.ExtrudeGeometry(s,{depth:8,bevelSize:1,bevelThickness:2,bevelSegments:2}),material(gold,.5),0,0,0);
  }
  function render(state,hit,selection) {
    if(stage!==state.stage){clear(board);stage=state.stage;plane(board,1280,800,map('felt'+stage,()=>feltPrint(stage)),0,0,-5);}
    const turn=state.stage+'-'+state.turn;
    swapAt=previousTurn===turn && swapping!==hit.cut && !state.outcome ? time : -10;
    previousTurn=turn;
    clear(pieces);moving=[];held=[];swapping=hit.cut;
    const terminal=Boolean(state.outcome);
    const w=terminal?203:250,h=terminal?254:345,y=terminal?137:151;
    card(hit.player,359-w/2,y,w,h,[],true,-.023);
    card(hit.enemy,921-w/2,y,w,h,[],true,.023);
    shears(hit.cut);
    state.you.hand.forEach((c,i)=>held.push(card(c,handX(i),570,203,197,[selection.head===i?'head':'',selection.body===i?'body':''])));
    if(hit.move.keep&&!state.outcome) card(hit.move.keep,1004,585,192,177,[],false,-.035);
    const count=state.outcome?state.foe.hand.length:state.foe.hand.length-1;
    for(let i=0;i<count;i++){
      const root=screen(new T.Group(),991+85*i,72,4+i);root.rotation.z=.04-i*.045;pieces.add(root);
      shadow(root,80,96);box(root,80,96,4,material('#9c794d'),0,0,0);
      plane(root,79,95,map('back'+stage,()=>backPrint(stage)),0,0,2.1);
    }
    if(state.stage===2)crown(state.outcome==='win');
    if(state.outcome){
      for(const dir of [-1,1]){
        const loose=screen(new T.Group(),640,291,16);pieces.add(loose);
        thread(loose,[[dir*183,10,1],[dir*142,21,3],[dir*116,2,1],[dir*71,-11,1],[dir*49,4,1]],'#c69a72',1.7);
        for(let n=-1;n<=1;n++)thread(loose,[[dir*50,4,1],[dir*44,8+n*3,1],[dir*(34+n*2),6+n*8,1]],'#f2ce9e',.8);
      }
    }
    if(state.outcome && hit.cancelled){
      const x=hit.cancelled==='rival'?847:285;
      const mark=screen(new T.Group(),x,191,29);pieces.add(mark);
      for(const direction of [-1,1]){
        const stroke=box(mark,76,12,4,material('#422736'),0,0,0);stroke.rotation.z=.73*direction;
        const center=box(mark,70,5.5,4,material('#ee7659'),0,0,4);center.rotation.z=.73*direction;
      }
    }
    if(state.outcome==='loss' && state.stage===1){
      const crack=screen(new T.Group(),991,173,16);pieces.add(crack);
      thread(crack,[[0,0,1],[-12,-20,1],[-7,-28,1],[-20,-56,1]],'#5d5550',2.2);
    }
  }
  function tick(now){
    time=now/1000;
    const t=time-actionAt, pulse=reduced()?0:Math.sin(Math.PI*Math.min(1,t/.48));
    blades.forEach((jaw,i)=>jaw.rotation.z=(i?1:-1)*(.42-.34*pulse+(reduced()?0:.018*Math.sin(time*1.8))));
    for(const {side,cy,left} of moving){
      const progress=reduced()?1:Math.min(1,Math.max(0,(time-swapAt)/.34));
      const distance=1-progress*progress*(3-2*progress);
      side.position.x=(left?1:-1)*562*distance;
      side.position.z=38*Math.sin(Math.PI*progress);
      side.position.y=cy+(swapping?3:0)+12*pulse+Math.sin(Math.PI*progress)*(left?19:-15);
      side.rotation.y=pulse*(left?.3:-.3);
      side.rotation.z=swapping?(left?.016:-.016):0;
    }
    held.forEach((obj,i)=>{
      if(reduced())return;
      const phase=Math.min(1,Math.max(0,(time-dealingAt-i*.06)*3));
      obj.rotation.x=(1-phase)*.95;
    });
    renderer.render(scene,camera);requestAnimationFrame(tick);
  }
  function resize(){renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);}
  new ResizeObserver(resize).observe(canvas);resize();tick(performance.now());
  return {render, clash(){actionAt=time;}, deal(){dealingAt=time;}};
}
