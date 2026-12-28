import {newStreet,canEnter,stepStreet,residents,busOverlap} from './street.js';
import {cue,soundControl} from './audio.js';
import {files,collect,shiftCost,sites,hall,suspects,theories,newCase,decide,finish,record} from './case.js';
import {makeWorld} from './world.js';
import {flatWorld} from './flat.js';
const $=s=>document.querySelector(s),panel=$('#panel'),sheet=$('#sheet'),keys=new Set();
const places=[...sites,hall], pins=places.map(s=>{const el=document.createElement('span');el.className='pin';el.textContent=s.name;$('#labels').append(el);return el;});
const filePins=files.map(file=>{
 const marker=document.createElement('span');
 marker.className='pin field-file';
 marker.textContent='▣ '+file.title;
 marker.hidden=true;
 $('#labels').append(marker);
 return marker;
});
const pickup=document.createElement('div');
pickup.className='pickup';pickup.hidden=true;pickup.setAttribute('role','status');
$('#view').append(pickup);
let noticeUntil=0,street=newStreet(),distance=0,events=[],waiting=false;
function log(label){events.push({time:Math.floor(t),label});}
function clock(sec){return Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');}
function contents(){
 const list=Object.keys(run.files).map(id=>'<li><b>'+files[id].title+'</b> · '+sites[id].name+'<br>'+files[id].note+'</li>');
 for(const id of Object.keys(run.visits))list.push('<li><b>Witness statement · '+sites[id].name+'</b><br>'+sites[id].clue+'</li>');
 if(run.dispatch)list.push('<li><b>Courier memo</b><br>The sponsor attended launches but missed the reviews.</li>');
 return list.length?'<ul class="log">'+list.join('')+'</ul>':'<p>Your inventory is empty. Walk through a gold marker to collect your first field file.</p>';
}
function inventory(){if(!playing)return;log('Opened inventory');page('Field kit','Inventory',contents(),true);action('Return to district',leave,true);}
$('#inventory').onclick=inventory;
let world,run,goal=0,near=-1,t=0,last=0,playing=false,canClose=false;
const p={x:0,z:4,moving:false,angle:0};
function page(k,title,html,close=false){keys.clear();canClose=close;sheet.innerHTML='<span class="eyebrow">'+k+'</span><h2 id="heading">'+title+'</h2>'+html;if(!panel.open)panel.showModal();sheet.scrollTop=0;}
function action(label,fn,primary=false,disabled=false){const b=document.createElement('button');b.textContent=label;b.disabled=disabled;if(primary)b.className='primary';b.onclick=fn;(sheet.querySelector('.options')||sheet).append(b);return b;}
function leave(){panel.close();keys.clear();last=performance.now();}
panel.addEventListener('cancel',e=>{if(!canClose)e.preventDefault();});
const guide = '<ol class="guide"><li><b>Find a witness.</b> You are the red detective. Start northwest at the Library. Hold WASD, the arrow keys or a direction on the on-screen pad to walk around buildings.</li><li><b>Interview and decide.</b> Walk through gold file markers for optional evidence and two points each. Stand beside the witness and press E or tap Talk. Spend 0–2 staff shifts on a response. Your five shifts must cover four districts.</li><li><b>Close the case.</b> Each decision files a clue. After four clues, enter the Drawing Room and accuse the suspect linked to the most evidence.</li></ol>';
function help() {
  page('Field guide','How to play',guide+'<p class="fine">M opens the mission map. Select a destination to track it. I opens your inventory. Talk to residents for directions. At the south road, give a passing bus room to clear. The yellow courier carries bonus evidence.</p>',true);
  action('Resume investigation',leave,true);
  soundControl(action('Sound off',()=>{}));
}
$('#help').onclick=help;
soundControl($('#sound'));
document.addEventListener('click',()=>soundControl($('#sound')));
function start(){
 playing=false;page('District investigations','The Vanishing Pilot', '<p>A citywide AI pilot worked in the demo. On Monday morning, the queues were just as long. Find out why.</p><p><b>Your assignment</b><br>Interview four witnesses, spend five staff shifts, and take your evidence to the Drawing Room.</p><label>First suspicion<select id="first">'+suspects.map((v,i)=>'<option value="'+i+'">'+v+' · '+theories[i]+'</option>').join('')+'</select></label>'+guide+'');
 action('Begin investigation',()=>{run=newCase(Number($('#first').value));Object.assign(p,{x:0,z:4,moving:false,angle:0});t=0;goal=0;noticeUntil=0;street=newStreet();events=[];distance=0;waiting=false;log('Initial suspicion: '+suspects[run.first]);pickup.hidden=true;playing=true;cue();leave();},true);
 soundControl(action('Sound off',()=>{}));
}
function coordinate(s){return 'left:'+((s.x+30)/60*100)+'%;top:'+((s.z+29)/58*100)+'%';}
function map(){
 if(!playing)return;log('Opened mission map');cue();page('Field notebook','Mission map','<div class="mapbox">'+places.map((s,i)=>'<span style="'+coordinate(s)+'">'+(Object.hasOwn(run.visits,i)?'✓ ':'')+s.name+'</span>').join('')+'<i aria-label="Your position" style="'+coordinate(p)+'">●</i></div><p class="fine">Red dot: your position. Choose a destination to track it on foot.</p><div class="map-links"></div><h3>Field files</h3><ul class="log">'+files.map((f,i)=>'<li>'+f.title+' · '+(run.files[i]?f.note:'Find near the '+sites[i].name)+ '</li>').join('')+'</ul><h3>Witness evidence</h3><ul class="log">'+(Object.keys(run.visits).map(i=>'<li><b>'+sites[i].name+'</b> · '+sites[i].clue+'</li>').join('')||'<li>Your notebook is empty.</li>')+'</ul>',true);
 places.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.name;b.onclick=()=>{goal=i;log('Tracked '+s.name);leave();};sheet.querySelector('.map-links').append(b);});action('Return to district',leave);
}
function interview(id){
 const s=sites[id];log('Interviewed '+s.npc);
 if(Object.hasOwn(run.visits,id)){page(s.name,'Filed evidence','<p>'+s.clue+'</p><p>'+s.options[run.visits[id]][3]+'</p>',true);action('Return',leave);return;}
 page(s.name,s.npc,'<p>“'+s.line+'”</p>'+(run.files[id]?'<p class="intel"><b>'+files[id].title+'</b> · '+files[id].note+'</p>':'')+(id===2?'<p class="fine">'+(shiftCost(run,2,0)===1?'Your coached Library staff and audit slip reduce the checkpoint to one shift.':'A coached Library shift and the audit slip can cut checkpoint staffing from two shifts to one.')+'</p>':'')+'<p><b>Allocate a response</b> · '+run.credits+' staff shifts available</p><div class="options"></div>',true);
 s.options.forEach(([label],i)=>action(label+' · '+shiftCost(run,id,i)+' shifts',()=>{
 const spent=shiftCost(run,id,i);if(!decide(run,id,i))return;
 log(s.name+' · '+label+' · '+spent+' shifts · +'+s.options[i][2]+' value');
 cue(1.25);
 const [,,value,result]=s.options[i];goal=sites.findIndex((_,n)=>!Object.hasOwn(run.visits,n));if(goal<0)goal=4;
 page('Evidence filed · +'+value+' value',s.name,'<p><b>'+result+'</b></p><p>'+s.clue+'</p><p class="fine">Implicated: '+s.implicated.map(n=>suspects[n]).join(' · ')+'</p>');action('Back to the streets',leave,true);
 },false,shiftCost(run,id,i)>run.credits));action('Decide later',leave);
}
function accuse(){
 const missing=4-Object.keys(run.visits).length;
 if(missing){page('Drawing Room','The board needs evidence','<p>Interview '+missing+' more witnesses before making your accusation.</p>',true);action('See mission map',map);action('Return',leave);return;}
 const counts=suspects.map((_,n)=>sites.filter(s=>s.implicated.includes(n)).length);
 page('Drawing Room','Make your accusation','<p>Which suspect connects the most evidence across the district?</p><div class="options"></div>',true);
 suspects.forEach((v,n)=>action(v+' · '+counts[n]+' witness links',()=>ending(n)));action('Review notebook',map);
}
function ending(n){
 const score=finish(run,n);if(score===null)return;cue(1.4);playing=false;
 let rows=[],saved=true;try{const stored=JSON.parse(localStorage.getItem('value-district-runs')||'[]');if(Array.isArray(stored))rows=stored.filter(r=>Number.isFinite(r?.score)&&Number.isInteger(r?.accused));}catch{}
 rows=record(rows,{score,accused:n});try{localStorage.setItem('value-district-runs',JSON.stringify(rows));}catch{saved=false;}
 log('Accused '+suspects[n]+' · '+score+' points');
 function report(){
  page('Debrief · '+score+' points','Case analytics','<div class="metrics"><b>'+clock(t)+'<small>active time</small></b><b>'+Math.round(distance)+' m<small>on foot</small></b><b>'+(5-run.credits)+'/5<small>shifts spent</small></b></div><h3>Score breakdown</h3><p>Interventions '+run.value+' · Field files '+Object.keys(run.files).length*2+' · Deduction '+(n===5?25:5)+' · Courier '+(run.dispatch?5:0)+'</p><details open><summary>Investigation timeline</summary><ol class="log">'+events.map(e=>'<li><b>'+clock(e.time)+'</b> · '+e.label+'</li>').join('')+'</ol></details><details><summary>Final inventory</summary>'+contents()+'</details><h3>Leaderboard · this browser</h3><ol>'+rows.map(r=>'<li>'+r.score+' points · '+suspects[r.accused]+'</li>').join('')+'</ol>'+(saved?'':'<p>Browser storage unavailable.</p>'));
  action('Replay case',start,true);
 }
 page('Drawing Room · Verdict',n===5?'The evidence holds.':'A symptom of a deeper failure.','<p>You accused <b>'+suspects[n]+'</b>. Three districts connect the missing results to leadership. The review board asks what you will do on Monday.</p><div class="options"></div>');
 for(const [choice,consequence] of [['Lead the first review','The sponsor joins the next shift and demonstrates how to challenge an AI result.'],['Assign a workflow owner','A named owner takes responsibility for the handoff and reports turnaround time.'],['Coach a frontline team','A team rehearses difficult cases together and brings its corrections to the next review.']]){
  action(choice,()=>{log('Closing commitment: '+choice);page('Case closed · '+score+' points','Monday morning','<p>'+consequence+'</p><p>Your commitment: <b>'+choice+'</b>.</p>');action('Open case analytics',report,true);});
 }

}
function interact(){
 if(!playing||panel.open)return;
 if(near>=0)cue(.9);
 if(near>=6){const [name,role,,line]=residents[near-6];log('Spoke to '+name+' · '+role);page(role,name,'<p>“'+line+'”</p>',true);action('Thanks',leave,true);return;}
 if(near===5){run.dispatch=true;log('Collected courier memo');page('Courier dispatch','A missing memo','<p>The sponsor signed every launch request, but attended none of the review meetings. Add 5 evidence points at case close.</p>');action('File dispatch',leave);return;}
 if(near===4)accuse();else if(near>=0)interview(near);
}
const mapping={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
addEventListener('keydown',e=>{if(panel.open||!playing)return;const d=mapping[e.key];if(d){e.preventDefault();keys.add(d);}else if(!e.repeat&&e.key.toLowerCase()==='e')interact();else if(!e.repeat&&e.key.toLowerCase()==='m')map();else if(!e.repeat&&e.key.toLowerCase()==='i')inventory();});
addEventListener('keyup',e=>keys.delete(mapping[e.key]));addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-dir]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.dir);};b.onlostpointercapture=()=>keys.delete(b.dataset.dir);});
$('#map').onclick=map;$('#talk').onclick=interact;
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(playing&&!panel.open){
 t+=dt;let x=Number(keys.has('right'))-Number(keys.has('left')),z=Number(keys.has('down'))-Number(keys.has('up'));const len=Math.hypot(x,z);p.moving=len>0;
 stepStreet(street,p,dt);
 const beforeX=p.x,beforeZ=p.z;
 let blocked=false;
 if(len){
  p.angle=Math.atan2(x,z);const nx=p.x+x/len*dt*9,nz=p.z+z/len*dt*9;
  blocked=busOverlap(street.bus,nx,nz);
  if(world.free(nx,p.z)&&canEnter(street,nx,p.z))p.x=nx;
  if(world.free(p.x,nz)&&canEnter(street,p.x,nz))p.z=nz;
 }
 const travelled=Math.hypot(p.x-beforeX,p.z-beforeZ);
 distance+=travelled;p.moving=travelled>.001;
 if(blocked&&!waiting){log('Waited for the bus');pickup.textContent='Bus passing · cross when the lane clears.';noticeUntil=t+2;}
 waiting=blocked;
 files.forEach((f,i)=>{
  if(Math.hypot(f.x-p.x,f.z-p.z)<1.9 && collect(run,i)){
   pickup.textContent=f.title+' filed · +2 points. '+f.note;
   noticeUntil=t+5;log('Collected '+f.title);cue(1.15);setTimeout(()=>cue(1.55),125);
  }
 });
 pickup.hidden=t>=noticeUntil;
 near=places.findIndex(s=>Math.hypot(s.x-p.x,s.z-p.z)<3.2);
 if(near===-1&&!run.dispatch&&Math.hypot(Math.sin(t*.25)*14-p.x,p.z)<2.8)near=5;
 if(near<0){const local=street.people.findIndex(n=>Math.hypot(n.x-p.x,n.z-p.z)<2.7);if(local>=0)near=local+6;}
 $('#inventory').textContent='Inventory ('+(Object.keys(run.files).length+Object.keys(run.visits).length+Number(run.dispatch))+')';
 $('#talk').disabled=near<0;$('#talk').textContent=near>=6?'Talk to '+residents[near-6][0]+' · E':near===5?'Catch courier · E':near===4?'Enter hall · E':(near>=0?'Talk to '+sites[near].npc.split(' · ')[0]+' · E':'Talk · E');
 $('#stats').textContent=Object.keys(run.visits).length+'/4 clues · '+run.credits+' shifts · '+run.value+' value';
 const g=places[goal],dx=g.x-p.x,dz=g.z-p.z;$('#mission').textContent='Track: '+g.name+' · '+(Math.abs(dx)<2&&Math.abs(dz)<2?'here':(Math.abs(dz)>2?(dz<0?'N':'S'):'')+(Math.abs(dx)>2?(dx<0?'W':'E'):''))+' · '+Math.round(Math.hypot(dx,dz))+' m';
 }
 world.draw(p,t,run?.visits||{},run?.dispatch||false,street);
 filePins.forEach((el,i)=>{
  el.hidden=!playing || !!run?.files[i];
  if(!el.hidden){const [x,y]=world.project(files[i].x,files[i].z);el.style.left=x+'%';el.style.top=y+'%';}
 });
 places.forEach((s,i)=>{pins[i].classList.toggle('tracked',playing&&i===goal);const [x,y]=world.project(s.x,s.z);pins[i].style.left=x+'%';pins[i].style.top=y+'%';pins[i].textContent=(run&&Object.hasOwn(run.visits,i)?'✓ ':'')+s.name;});
 requestAnimationFrame(frame);
}
try{world=await Promise.race([makeWorld($('#city')),new Promise((_,reject)=>setTimeout(()=>reject(Error('Renderer timeout')),8000))]);}catch{world=flatWorld($('#city'));}
start();requestAnimationFrame(frame);
