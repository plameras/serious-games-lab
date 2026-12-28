// Axis-aligned street actors. All distances are metres and speeds metres/second.
export const residents = [
 ['Ada','Records clerk','#76a2cb','The handoff log is east of the centre, on the road to the Lab.',-11,-2,4],
 ['Teo','Night tutor','#a188c9','Try the Library before the Vault. Coached staff can cover the audit checkpoint.',-19,-10,2],
 ['Lin','Bus dispatcher','#c38868','The east–west bus uses the south road. Wait at the kerb if it is passing.',7,23.5,4],
 ['Rae','Union delegate','#529c91','Read the shift rota. The night team never got supervised practice.',-8,15,3],
 ['Emil','Data steward','#809c72','An audit slip and trained reviewers can save you a staff shift.',-21,15,2],
 ['Pia','Civic reporter','#aa7997','Look for a pattern across witnesses before accusing a suspect.',8,-24,3]
];
export function newStreet(){
 return {bus:{x:-23,z:22,dir:1,speed:3.4},people:residents.map((r,i)=>({x:r[4],z:r[5],dir:i%2?-1:1,walking:false})),yielding:false};
}
export function busOverlap(bus,x,z){return Math.abs(bus.x-x)<2.42 && Math.abs(bus.z-z)<1.12;}
export function canEnter(street,x,z){
 return !busOverlap(street.bus,x,z)&&street.people.every(n=>Math.hypot(n.x-x,n.z-z)>=.78);
}
export function stepStreet(street,p,dt){
 const b=street.bus;
 if(b.x>=25||b.x<=-25)b.dir=b.x>0?-1:1;
 const ahead=(p.x-b.x)*b.dir;
 const braking=Math.abs(p.z-b.z)<1.2 && ahead>=0 && ahead<4.2;
 b.speed=Math.max(0,Math.min(3.4,b.speed+(braking?-7:2.4)*dt));
 const nx=b.x+b.dir*b.speed*dt;
 if(!busOverlap({...b,x:nx},p.x,p.z))b.x=nx;else b.speed=0;
 street.people.forEach((n,i)=>{
  const home=residents[i][4],span=residents[i][6];
  if(n.x>=home+span||n.x<=home-span)n.dir=n.x>home?-1:1;
  const x=n.x+n.dir*(.70+i*.06)*dt;
  n.walking=Math.hypot(x-p.x,n.z-p.z)>.92;
  if(n.walking)n.x=x;
 });
}
