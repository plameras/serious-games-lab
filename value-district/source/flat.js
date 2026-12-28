import {residents} from './street.js';
// Orthographic tactical view also works without a GPU or a network-loaded 3D engine.
import {sites,hall} from './case.js';
export function flatWorld(old){
 const canvas=old.cloneNode();old.replaceWith(canvas);
 const ctx=canvas.getContext('2d');let w=0,h=0,k=1,ox=0,oz=0;
 function xy(x,z){return [w/2+(x-ox)*k,h/2+(z-oz)*k];}
 function rect(x,z,a,b,c){const [u,v]=xy(x,z);ctx.fillStyle=c;ctx.fillRect(u-a*k/2,v-b*k/2,a*k,b*k);}
 function dot(x,z,r,c){const [u,v]=xy(x,z);ctx.fillStyle=c;ctx.beginPath();ctx.arc(u,v,r*k,0,Math.PI*2);ctx.fill();}
 const blocks=[...sites,hall].map(s=>[s.x,s.z-3.5,6.5,4.5]);
 return {free(x,z){return Math.abs(x)<28&&Math.abs(z)<27&&!blocks.some(([a,b,c,d])=>Math.abs(x-a)<c/2+.5&&Math.abs(z-b)<d/2+.5);},
 draw(p,t,done,dispatch,street){w=canvas.clientWidth;h=canvas.clientHeight;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}k=Math.min(w/36,h/32);ox=p.x*.8;oz=p.z*.8;ctx.fillStyle='#98b8a8';ctx.fillRect(0,0,w,h);
 for(const x of [-18,0,18])rect(x,0,4,58,'#708489');for(const z of [-22,-12,0,13,22]){rect(0,z,57,3.4,'#708489');for(let x=-26;x<=26;x+=4)rect(x,z,1,.13,'#eddbad');}
 for(const s of [...sites,hall]){rect(s.x+.3,s.z-3.2,6.5,4.5,'#546b69');rect(s.x,s.z-3.5,6.5,4.5,s.color);rect(s.x,s.z-3.5,4.4,2.4,'#526568');dot(s.x,s.z,.65,s.color);}
 for(const x of [-25,-9,9,25])for(const z of [-6,6,19])dot(x,z,1.3,'#628b72');
 rect(street.bus.x,street.bus.z,3.8,1.15,'#ae5844');
 street.people.forEach((n,i)=>dot(n.x,n.z,.46,residents[i][2]));
 if(!dispatch)dot(Math.sin(t*.25)*14,0,.7,'#f9d256');dot(p.x,p.z,.95,'#fff0c3');dot(p.x,p.z,.68,'#b53428');
 },project(x,z){const [u,v]=xy(x,z-1.6);return [u/w*100,v/h*100];}};
}
