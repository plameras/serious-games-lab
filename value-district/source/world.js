import {residents} from './street.js';
import {kit} from './assets.js';
import {sites,hall} from './case.js';
export async function makeWorld(canvas){
 const T=await import('three'), renderer=new T.WebGLRenderer({canvas,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
 const scene=new T.Scene();scene.background=new T.Color('#b6d6d6');scene.fog=new T.FogExp2('#b6d6d6',.008);
 const camera=new T.OrthographicCamera(-20,20,15,-15,.1,180);
 scene.add(new T.HemisphereLight(0xfffaf0,0x829eaa,2.1));
 const sun=new T.DirectionalLight(0xffe6bc,2.1);sun.position.set(-18,35,12);scene.add(sun);
 const a=kit(T),blocks=[];
 function block(x,z,w,d){blocks.push([x,z,w/2+.5,d/2+.5]);}
 a.box(scene,'#82aaa3',0,-.55,0,80,1,80);
 for(const x of [-18,0,18])a.box(scene,'#63777c',x,-.025,0,4,.12,59);
 for(const z of [-22,-12,0,13,22]){a.box(scene,'#667b80',0,-.01,z,57,.15,3.4);for(let x=-26;x<=26;x+=4)a.box(scene,'#d7cba4',x,.08,z,1,.03,.12);}
 for(const [i,s] of [...sites,hall].entries()){a.landmark(scene,s,i);block(s.x,s.z-3.5,6.5,4.5);}
 for(const x of [-25,-12,-6,7,12,25])for(const z of [-20,-6,6,19]){
  if((x===-6||x===7)&&z===6){a.tree(scene,x,z);continue;}
  const h=2+Math.abs(x*3+z)%6,c=['#abaea3','#d5b9a2','#9cb1ba'][Math.abs(x+z)%3];
  a.box(scene,c,x,h/2,z,3.8,h,3.4);a.box(scene,'#526776',x,h+.12,z,4.1,.24,3.7);
  for(let y=1;y<h;y+=1.5)for(const dx of [-1,1])a.box(scene,'#e8dbc1',x+dx,y,z+1.72,.66,.55,.08);
  block(x,z,3.8,3.4);
 }
 for(let z=-20;z<25;z+=6){a.tree(scene,-28,z);a.tree(scene,28,z);}
 for(const x of [-18,0,18])for(let i=-2;i<=2;i++)a.box(scene,"#e7dcbf",x+i*.5,.1,22,.24,.02,3);
 const tram=new T.Group();scene.add(tram);
 a.box(tram,'#ae5844',0,.72,0,3.8,1.05,1.15);
 a.box(tram,'#d7e8d8',0,1.46,0,3.35,.55,1.02);
 for(const dx of [-1.25,1.25])for(const dz of [-.54,.54])a.box(tram,'#293c40',dx,.27,dz,.48,.48,.24);
 const player=a.person(scene,'#fc6953',0,4);
 const witnesses=[...sites,hall].map(s=>a.person(scene,s.color,s.x,s.z));
 const locals=residents.map(r=>a.person(scene,r[2],r[4],r[5]));
 const courier=a.person(scene,'#f2cd54',0,0);
 const ring=a.cylinder(scene,'#ffe194',0,.08,4,.85,.85,.04,24);
 const vector=new T.Vector3(),look=new T.Vector3();
 return {free(x,z){return Math.abs(x)<28&&Math.abs(z)<27&&!blocks.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);},
 draw(p,t,done,dispatch,street){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const ratio=renderer.getPixelRatio();if(Math.abs(canvas.width-w*ratio)>1||Math.abs(canvas.height-h*ratio)>1)renderer.setSize(w,h,false);
  const half=14;camera.left=-half*w/h;camera.right=half*w/h;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
  look.set(p.x*.8,0,p.z*.8);camera.position.set(look.x,35,look.z+26);camera.lookAt(look);camera.updateMatrixWorld();
  player.position.set(p.x,p.moving?Math.abs(Math.sin(t*11))*.12:0,p.z);player.rotation.y=p.angle;
  ring.position.set(p.x,.1,p.z);courier.position.x=Math.sin(t*.25)*14;courier.visible=!dispatch;
  witnesses.forEach((v,i)=>{v.position.y=.07*Math.sin(t*2+i);v.rotation.y=.35*Math.sin(t+i);});
  locals.forEach((mesh,i)=>{const n=street.people[i];mesh.position.set(n.x,n.walking?Math.abs(Math.sin(t*5+i))*.08:0,n.z);mesh.rotation.y=n.dir*Math.PI/2;});
  tram.position.set(street.bus.x,0,street.bus.z);tram.rotation.y=street.bus.dir<0?Math.PI:0;renderer.render(scene,camera);
 },project(x,z){vector.set(x,2.9,z).project(camera);return [(vector.x+1)*50,(1-vector.y)*50];}};
}
