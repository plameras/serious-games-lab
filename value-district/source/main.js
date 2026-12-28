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
let noticeUntil=0;
let world,run,goal=0,near=-1,t=0,last=0,playing=false,canClose=false;
const p={x:0,z:4,moving:false,angle:0};
function page(k,title,html,close=false){keys.clear();canClose=close;sheet.innerHTML='<span class="eyebrow">'+k+'</span><h2 id="heading">'+title+'</h2>'+html;if(!panel.open)panel.showModal();sheet.scrollTop=0;}
function action(label,fn,primary=false,disabled=false){const b=document.createElement('button');b.textContent=label;b.disabled=disabled;if(primary)b.className='primary';b.onclick=fn;(sheet.querySelector('.options')||sheet).append(b);return b;}
function leave(){panel.close();keys.clear();last=performance.now();}
panel.addEventListener('cancel',e=>{if(!canClose)e.preventDefault();});
const guide = '<ol class="guide"><li><b>Find a witness.</b> You are the red detective. Start northwest at the Library. Hold WASD, the arrow keys or a direction on the on-screen pad to walk around buildings.</li><li><b>Interview and decide.</b> Walk through gold file markers for optional evidence and two points each. Stand beside the witness and press E or tap Talk. Spend 0–2 staff shifts on a response. Your five shifts must cover four districts.</li><li><b>Close the case.</b> Each decision files a clue. After four clues, enter the Drawing Room and accuse the suspect linked to the most evidence.</li></ol>';
function help() {
  page('Field guide','How to play',guide+'<p class="fine">M opens the mission map. Select a destination to track it. The yellow courier is optional bonus evidence.</p>',true);
  action('Resume investigation',leave,true);
  soundControl(action('Sound off',()=>{}));
}
$('#help').onclick=help;
soundControl($('#sound'));
document.addEventListener('click',()=>soundControl($('#sound')));
function start(){
 playing=false;page('District investigations','The Vanishing Pilot', '<p>A citywide AI pilot worked in the demo. On Monday morning, the queues were just as long. Find out why.</p><p><b>Your assignment</b><br>Interview four witnesses, spend five staff shifts, and take your evidence to the Drawing Room.</p><label>First suspicion<select id="first">'+suspects.map((v,i)=>'<option value="'+i+'">'+v+' · '+theories[i]+'</option>').join('')+'</select></label>'+guide+'');
 action('Begin investigation',()=>{run=newCase(Number($('#first').value));Object.assign(p,{x:0,z:4,moving:false,angle:0});t=0;goal=0;noticeUntil=0;pickup.hidden=true;playing=true;cue();leave();},true);
 soundControl(action('Sound off',()=>{}));
}
function coordinate(s){return 'left:'+((s.x+30)/60*100)+'%;top:'+((s.z+29)/58*100)+'%';}
function map(){
 if(!playing)return;cue();page('Field notebook','Mission map','<div class="mapbox">'+places.map((s,i)=>'<span style="'+coordinate(s)+'">'+(Object.hasOwn(run.visits,i)?'✓ ':'')+s.name+'</span>').join('')+'<i aria-label="Your position" style="'+coordinate(p)+'">●</i></div><p class="fine">Red dot: your position. Choose a destination to track it on foot.</p><div class="map-links"></div><h3>Field files</h3><ul class="log">'+files.map((f,i)=>'<li>'+f.title+' · '+(run.files[i]?f.note:'Find near the '+sites[i].name)+ '</li>').join('')+'</ul><h3>Witness evidence</h3><ul class="log">'+(Object.keys(run.visits).map(i=>'<li><b>'+sites[i].name+'</b> · '+sites[i].clue+'</li>').join('')||'<li>Your notebook is empty.</li>')+'</ul>',true);
 places.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s.name;b.onclick=()=>{goal=i;leave();};sheet.querySelector('.map-links').append(b);});action('Return to district',leave);
}
function interview(id){
 const s=sites[id];
 if(Object.hasOwn(run.visits,id)){page(s.name,'Filed evidence','<p>'+s.clue+'</p><p>'+s.options[run.visits[id]][3]+'</p>',true);action('Return',leave);return;}
 page(s.name,s.npc,'<p>“'+s.line+'”</p>'+(run.files[id]?'<p class="intel"><b>'+files[id].title+'</b> · '+files[id].note+'</p>':'')+(id===2?'<p class="fine">'+(shiftCost(run,2,0)===1?'Your coached Library staff and audit slip reduce the checkpoint to one shift.':'A coached Library shift and the audit slip can cut checkpoint staffing from two shifts to one.')+'</p>':'')+'<p><b>Allocate a response</b> · '+run.credits+' staff shifts available</p><div class="options"></div>',true);
 s.options.forEach(([label],i)=>action(label+' · '+shiftCost(run,id,i)+' shifts',()=>{
 if(!decide(run,id,i))return;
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
 page('Case closed · '+score+' points',n===5?'The evidence holds.':'A symptom of a deeper failure.','<p>You first suspected <b>'+suspects[run.first]+'</b> and accused <b>'+suspects[n]+'</b>. Three districts point to Mr. Climate Setter: leadership shaped training, accountability and incentives.</p><p>Intervention value <b>'+run.value+'</b> · Field files <b>'+Object.keys(run.files).length*2+'</b> · Deduction <b>'+(n===5?25:5)+'</b> · Courier <b>'+(run.dispatch?5:0)+'</b></p><h3>Your district decisions</h3><ul>'+sites.map((s,i)=>'<li>'+s.name+': '+s.options[run.visits[i]][0]+'</li>').join('')+'</ul><h3>Leaderboard · this browser</h3><ol class="board">'+rows.map(r=>'<li>'+r.score+' points · '+(suspects[r.accused]||'Detective')+'</li>').join('')+'</ol><p class="fine">'+(saved?'Best eight completed cases.':'Browser storage unavailable. This result is shown for this session.')+'</p><p>Which workflow would you change first, and who would own the result?</p>');
 action('Replay case',start,true);
}
function interact(){
 if(!playing||panel.open)return;
 if(near>=0)cue(.9);
 if(near===5){run.dispatch=true;page('Courier dispatch','A missing memo','<p>The sponsor signed every launch request, but attended none of the review meetings. Add 5 evidence points at case close.</p>');action('File dispatch',leave);return;}
 if(near===4)accuse();else if(near>=0)interview(near);
}
const mapping={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
addEventListener('keydown',e=>{if(panel.open||!playing)return;const d=mapping[e.key];if(d){e.preventDefault();keys.add(d);}else if(!e.repeat&&e.key.toLowerCase()==='e')interact();else if(!e.repeat&&e.key.toLowerCase()==='m')map();});
addEventListener('keyup',e=>keys.delete(mapping[e.key]));addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-dir]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.dir);};b.onlostpointercapture=()=>keys.delete(b.dataset.dir);});
$('#map').onclick=map;$('#talk').onclick=interact;
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(playing&&!panel.open){
 t+=dt;let x=Number(keys.has('right'))-Number(keys.has('left')),z=Number(keys.has('down'))-Number(keys.has('up'));const len=Math.hypot(x,z);p.moving=len>0;
 if(len){p.angle=Math.atan2(x,z);x=p.x+x/len*dt*9;z=p.z+z/len*dt*9;if(world.free(x,p.z))p.x=x;if(world.free(p.x,z))p.z=z;}
 files.forEach((f,i)=>{
  if(Math.hypot(f.x-p.x,f.z-p.z)<1.9 && collect(run,i)){
   pickup.textContent=f.title+' filed · +2 points. '+f.note;
   noticeUntil=t+5;cue(1.15);
  }
 });
 pickup.hidden=t>=noticeUntil;
 near=places.findIndex(s=>Math.hypot(s.x-p.x,s.z-p.z)<3.2);
 if(near===-1&&!run.dispatch&&Math.hypot(Math.sin(t*.25)*14-p.x,p.z)<2.8)near=5;
 $('#talk').disabled=near<0;$('#talk').textContent=near===5?'Catch courier · E':near===4?'Enter hall · E':(near>=0?'Talk to '+sites[near].npc.split(' · ')[0]+' · E':'Talk · E');
 $('#stats').textContent=Object.keys(run.visits).length+'/4 clues · '+run.credits+' shifts · '+run.value+' value';
 const g=places[goal],dx=g.x-p.x,dz=g.z-p.z;$('#mission').textContent='Track: '+g.name+' · '+(Math.abs(dx)<2&&Math.abs(dz)<2?'here':(Math.abs(dz)>2?(dz<0?'N':'S'):'')+(Math.abs(dx)>2?(dx<0?'W':'E'):''))+' · '+Math.round(Math.hypot(dx,dz))+' m';
 }
 world.draw(p,t,run?.visits||{},run?.dispatch||false);
 filePins.forEach((el,i)=>{
  el.hidden=!playing || !!run?.files[i];
  if(!el.hidden){const [x,y]=world.project(files[i].x,files[i].z);el.style.left=x+'%';el.style.top=y+'%';}
 });
 places.forEach((s,i)=>{pins[i].classList.toggle('tracked',playing&&i===goal);const [x,y]=world.project(s.x,s.z);pins[i].style.left=x+'%';pins[i].style.top=y+'%';pins[i].textContent=(run&&Object.hasOwn(run.visits,i)?'✓ ':'')+s.name;});
 requestAnimationFrame(frame);
}
try{world=await Promise.race([makeWorld($('#city')),new Promise((_,reject)=>setTimeout(()=>reject(Error('Renderer timeout')),8000))]);}catch{world=flatWorld($('#city'));}
start();requestAnimationFrame(frame);
