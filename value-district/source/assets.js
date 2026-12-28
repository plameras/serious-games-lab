// Procedural city kit. All meshes use stock Three.js primitives.
export function kit(T){
 const materials=new Map(),cube=new T.BoxGeometry(1,1,1);
 function material(color){if(!materials.has(color))materials.set(color,new T.MeshLambertMaterial({color}));return materials.get(color);}
 function mesh(parent,g,color,x,y,z){const m=new T.Mesh(g,material(color));m.position.set(x,y,z);parent.add(m);return m;}
 function box(p,c,x,y,z,w,h,d){const m=mesh(p,cube,c,x,y,z);m.scale.set(w,h,d);return m;}
 function cylinder(p,c,x,y,z,top,bottom,h,n=12){return mesh(p,new T.CylinderGeometry(top,bottom,h,n),c,x,y,z);}
 function person(p,color,x,z){const g=new T.Group();p.add(g);g.position.set(x,0,z);box(g,color,0,.96,0,.8,1,.55);box(g,'#e6b692',0,1.8,0,.54,.56,.52);box(g,'#263942',0,2.1,0,.61,.16,.56);for(const dx of [-.22,.22])box(g,'#233c44',dx,.27,0,.29,.55,.42);return g;}
 function tree(p,x,z){cylinder(p,'#775746',x,1,z,.16,.21,2);cylinder(p,'#547f70',x,2.6,z,.6,1.35,2.4,7);}
 function landmark(p,site,id){
  const x=site.x,z=site.z-3.5,c=site.color;
  box(p,'#b3b0a1',x,.15,z,7,.3,5);box(p,c,x,1.6,z,6,3,4);
  box(p,'#3b5558',x,3.2,z,6.6,.38,4.6);
  for(const dx of [-2,0,2])box(p,'#ffe7aa',x+dx,1.8,z+2.03,1,.9,.09);
  if(id===0){for(const dx of [-2.4,-.8,.8,2.4])cylinder(p,'#e9d4b8',x+dx,1.55,z+2.3,.22,.28,2.8);}
  if(id===1){for(const dx of [-1.6,1.6])cylinder(p,'#c7e3de',x+dx,4,z,.7,.9,1.6);}
  if(id===2)box(p,'#516079',x,1.3,z+2.15,1.7,2.4,.15);
  if(id===3){cylinder(p,'#f3dbb3',x,5,z,.9,1.5,4);cylinder(p,'#fff093',x,7.3,z,1,1,.8);cylinder(p,'#384a52',x,8,z,0,1.4,.8);}
  if(id===4)cylinder(p,'#bfa977',x,4,z,0,3,1.8,4);
 }
 return {box,cylinder,person,tree,landmark};
}
