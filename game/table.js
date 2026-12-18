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
  function tornEdge(side,w,edge,upper) {
    const outward=upper?-1:1;
    const rim=new T.Shape();
    rim.moveTo(-w/2,edge-outward*2);
    rim.lineTo(w/2,edge-outward*2);
    for(let i=0;i<=32;i++){
      rim.lineTo(w/2-i*w/32,edge+outward*(i%2?4.2:1));
    }
    rim.closePath();
    place(side,new T.ShapeGeometry(rim),new T.MeshBasicMaterial({color:upper?'#dfc49a':'#998365',side:T.DoubleSide}),0,0,2.7);
    for(let i=0;i<9;i++){
      const sx=w*(.02+i*.037);
      const tuft=place(side,new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:i%3?'#fff3d6':'#deceac',roughness:1}),sx,edge+outward*(i%3),2);
      tuft.scale.set(w/31,3+(i*7%5),2.7);tuft.rotation.z=(i%3-1)*.22;
    }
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
      const facing=large && x>640?-1:1;
      const stamp=[part.id,upper,value,score.effect,active,large,facing].join('/');
      plane(side,w-2,height-2,map(stamp,()=>cardHalf(part,upper,value,score.effect,active,large,facing)),0,0,2.15);
      if(large && upper) moving.push({side,cy,left:x<640});
      if(large && swapping)tornEdge(side,w,(upper?-1:1)*height/2,upper);
    }
    if(large) for(let i=0;i<10;i++){
      const sx=-w*.44+i*w*.096;
      thread(root,[[sx,-h*.04-3,3],[sx+2,-h*.04,5],[sx+4,-h*.04+3,3]],'#e2ca98',.75);
    }
    return root;
  }
  function shears(isCut,x=640,y=348,scale=1.10) {
    scissors=screen(new T.Group(),x,y,22);pieces.add(scissors);scissors.rotation.z=-.12;scissors.scale.setScalar(scale);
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
      const line=screen(new T.Group(),640,296,15);pieces.add(line);
      const color=dir<0?'#ffd87a':'#64cccf';
      const route=[[-dir*154,-24,0],[-dir*100,-12,3],[-dir*40,26,5],[dir*4,39,6],[dir*69,52,4],[dir*130,40,2],[dir*144,40,2]];
      thread(line,route,color,4);
      const arrow=place(line,new T.ConeGeometry(12,24,3),material(color),dir*148,40,3);
      arrow.rotation.z=-dir*Math.PI/2;
    }
  }
  function crown(fallen) {
    const root=screen(new T.Group(),fallen?872:917,fallen?189:148,30);root.rotation.z=fallen?-.68:.035;pieces.add(root);
    const s=new T.Shape();s.moveTo(-31,0);s.lineTo(-38,36);s.lineTo(-15,21);s.lineTo(0,45);s.lineTo(17,20);s.lineTo(34,35);s.lineTo(27,0);s.closePath();
    place(root,new T.ExtrudeGeometry(s,{depth:8,bevelSize:1,bevelThickness:2,bevelSegments:2}),material('#edc77b',.27),0,0,0);
    box(root,59,6,3,material('#795538',.38),-2,4,9);
    place(root,new T.OctahedronGeometry(6),material('#46776e'),-2,15,9);
  }
  function lastStrike(hit,state) {
    const root=screen(new T.Group(),640,313,13);pieces.add(root);
    if(hit.cancelledDamage>0){
      const direction=hit.cancelled==='rival'?1:-1;
      root.scale.x=direction;
      const flash=new T.Shape();
      flash.moveTo(-246,-16);flash.lineTo(-46,6);flash.lineTo(-70,19);
      flash.lineTo(83,8);flash.lineTo(67,19);flash.lineTo(248,20);
      flash.lineTo(40,-6);flash.lineTo(56,-18);flash.lineTo(-63,-5);flash.closePath();
      place(root,new T.ExtrudeGeometry(flash,{depth:3,bevelThickness:1.4,bevelSize:1.4,bevelSegments:1}),material('#f4bc49',.24),0,0,3);
      for(const dir of [-1,1]){
        thread(root,[[dir*230,-1,0],[dir*164,dir*13,0],[dir*88,dir*24,0]],'#f2d18a',1.8);
        thread(root,[[dir*225,-11,0],[dir*180,-9,1],[dir*114,-20,0]],'#c7a276',1.1);
      }
    } else if(state.outcome==='loss' && hit.take>0) {
      for(const dir of [-1,1]){
        const snapped=[[dir*253,-3,0],[dir*193,-1,1],[dir*130,12,1],[dir*62,7,2],[dir*25,-5,2]];
        thread(root,snapped,'#de6650',5.5);
        for(let n=-2;n<=2;n++)thread(root,[[dir*29,-5,2],[dir*21,2+n*4,2],[dir*(8+n*3),2+n*8,2]],'#f59c7a',1.6);
      }
    }
    if(state.missedCutWin)shears(false,447,405,.42);
  }
  function render(state,hit,selection) {
    if(stage!==state.stage){clear(board);stage=state.stage;plane(board,1280,800,map('felt'+stage,()=>feltPrint(stage)),0,0,-5);}
    const turn=state.stage+'-'+state.turn;
    swapAt=previousTurn===turn && swapping!==hit.cut && !state.outcome ? time : -10;
    previousTurn=turn;
    clear(pieces);moving=[];held=[];blades=[];swapping=hit.cut&&!state.outcome;
    const terminal=Boolean(state.outcome);
    const w=terminal?272:250,h=terminal?333:345,y=terminal?134:151;
    card(hit.player,(terminal?222:359)-w/2,y,w,h,[],true,-.023);
    card(hit.enemy,(terminal?1058:921)-w/2,y,w,h,[],true,.023);
    if(state.cut&&!terminal)shears(hit.cut);
    state.you.hand.forEach((c,i)=>{
      const x=terminal?640-(state.you.hand.length*249-14)/2+249*i:handX(i);
      held.push(card(c,x,terminal?594:570,terminal?235:203,terminal?180:197,[selection.head===i?'head':'',selection.body===i?'body':'']));
    });
    if(hit.move.keep&&!state.outcome) card(hit.move.keep,1004,585,192,177,[],false,-.035);
    const count=state.outcome?state.foe.hand.length:state.foe.hand.length-1;
    for(let i=0;i<count;i++){
      const root=screen(new T.Group(),(terminal?562:991)+85*i,72,4+i);root.rotation.z=.04-i*.045;pieces.add(root);
      shadow(root,80,96);box(root,80,96,4,material('#9c794d'),0,0,0);
      plane(root,79,95,map('back'+stage,()=>backPrint(stage)),0,0,2.1);
    }
    if(state.stage===2)crown(state.outcome==='win');
    if(terminal)lastStrike(hit,state);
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
      side.position.y=cy+(swapping?19:0)+12*pulse+Math.sin(Math.PI*progress)*(left?19:-15);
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
