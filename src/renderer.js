
'use strict';
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let toastTimer=null;
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t);}t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;},3800);}
function confirmDialog(title,message,label){return new Promise(resolve=>{const back=document.createElement('div');back.className='modal-back';back.innerHTML='<div class="modal" role="dialog" aria-modal="true"><h3></h3><p></p><div class="row"><button class="btn btn-ghost" data-a="cancel">Cancel</button><button class="btn" data-a="ok"></button></div></div>';back.querySelector('h3').textContent=title;back.querySelector('p').textContent=message;back.querySelector('[data-a="ok"]').textContent=label||'Confirm';const done=v=>{back.remove();document.removeEventListener('keydown',onKey);resolve(v);};const onKey=e=>{if(e.key==='Escape')done(false);};document.addEventListener('keydown',onKey);back.addEventListener('click',e=>{if(e.target===back)done(false);const a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a==='ok')done(true);if(a==='cancel')done(false);});document.body.appendChild(back);back.querySelector('[data-a="cancel"]').focus();});}
function promptDialog(title,label,initial){return new Promise(resolve=>{const back=document.createElement('div');back.className='modal-back';back.innerHTML='<div class="modal" role="dialog" aria-modal="true"><h3></h3><label><span></span><input></label><div class="row"><button class="btn btn-ghost" data-a="cancel">Cancel</button><button class="btn" data-a="ok">OK</button></div></div>';back.querySelector('h3').textContent=title;back.querySelector('label span').textContent=label;const input=back.querySelector('input');input.value=initial||'';const done=v=>{back.remove();document.removeEventListener('keydown',onKey);resolve(v);};const onKey=e=>{if(e.key==='Escape')done(null);if(e.key==='Enter')done(input.value);};document.addEventListener('keydown',onKey);back.addEventListener('click',e=>{if(e.target===back)done(null);const a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a==='ok')done(input.value);if(a==='cancel')done(null);});document.body.appendChild(back);input.focus();input.select();});}
function showView(name){$$('.view').forEach(v=>v.classList.toggle('is-active',v.id==='view-'+name));$$('.nav-item').forEach(n=>n.classList.toggle('is-active',n.dataset.view===name));closeDrawer();}
function openDrawer(){$('#drawer').classList.add('is-open');$('#backdrop').hidden=false;$('#menuBtn').setAttribute('aria-expanded','true');}
function closeDrawer(){$('#drawer').classList.remove('is-open');$('#backdrop').hidden=true;$('#menuBtn').setAttribute('aria-expanded','false');}
document.addEventListener('DOMContentLoaded',()=>{
 $('#menuBtn').addEventListener('click',openDrawer);
 $('#drawerClose').addEventListener('click',closeDrawer);
 $('#backdrop').addEventListener('click',closeDrawer);
 $$('.nav-item').forEach(n=>n.addEventListener('click',()=>showView(n.dataset.view)));
 $$('.arj-links a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();if(window.appApi)window.appApi.openExternal(a.href);}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDrawer();});
 if(typeof initApp==='function')initApp();
});
async function saveText(name,text){try{const r=await window.appApi.saveText({name,text});if(r&&r.ok)toast('Saved to '+r.path);else if(r&&!r.canceled)toast(r.error||'Save failed.');return r;}catch(err){toast('Save failed: '+err.message);return{ok:false,error:err.message};}}
async function copyText(text,label){try{const r=await window.appApi.copy(text);toast(r&&r.ok?(label||'Copied.'):((r&&r.error)||'Copy failed.'));}catch(err){toast('Copy failed: '+err.message);}}


const C=window.TimerCore;const KEY='arjo-timer-v1';
let zones=['UTC','Europe/London','Asia/Tehran','America/New_York'];
let sw={running:false,startedAt:0,elapsed:0,laps:[]};
let cd={running:false,endsAt:0,remaining:300000,duration:300000,done:false};
function save(){try{localStorage.setItem(KEY,JSON.stringify({zones,cdDuration:cd.duration}));}catch(_){}}
function load(){try{const raw=localStorage.getItem(KEY);if(!raw)return;const d=JSON.parse(raw);
 if(Array.isArray(d.zones))zones=C.sanitizeZones(d.zones);
 if(Number.isInteger(Number(d.cdDuration))&&Number(d.cdDuration)>=1000&&Number(d.cdDuration)<=86400000){cd.duration=Number(d.cdDuration);cd.remaining=cd.duration;}}catch(_){}}
function fmtZone(zone,now){try{return new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now);}
 catch(_){return '--:--:--';}}
function zoneMeta(zone,now){try{const date=new Intl.DateTimeFormat('en-GB',{timeZone:zone,weekday:'short',day:'numeric',month:'short'}).format(now);
 const off=new Intl.DateTimeFormat('en-GB',{timeZone:zone,timeZoneName:'shortOffset'}).formatToParts(now).find(p=>p.type==='timeZoneName');
 return date+(off?' · '+off.value:'');}catch(_){return '';}}
function renderClocks(){const now=new Date();
 $('#localClock').textContent='Local: '+now.toLocaleTimeString('en-GB');
 $('#clocks').innerHTML=zones.map(z=>'<div class="clock-card"><div class="row"><strong class="grow">'+esc(C.zoneLabel(z))+'</strong>'+
  '<button class="btn btn-ghost mini" data-zone="'+esc(z)+'" aria-label="Remove '+esc(C.zoneLabel(z))+' clock">Remove</button></div>'+
  '<b data-clock-time="'+esc(z)+'">'+fmtZone(z,now)+'</b><span class="muted small" data-clock-meta="'+esc(z)+'">'+esc(zoneMeta(z,now))+' · '+esc(z)+'</span></div>').join('')||
  '<p class="muted">No clocks yet. Add a city above.</p>';
 $$('[data-zone]').forEach(b=>b.addEventListener('click',()=>{zones=zones.filter(z=>z!==b.dataset.zone);save();renderClocks();}));}
function updateClocks(){const now=new Date();
 $('#localClock').textContent='Local: '+now.toLocaleTimeString('en-GB');
 zones.forEach(z=>{const t=document.querySelector('[data-clock-time="'+CSS.escape(z)+'"]');if(t)t.textContent=fmtZone(z,now);
  const m=document.querySelector('[data-clock-meta="'+CSS.escape(z)+'"]');if(m)m.textContent=zoneMeta(z,now)+' · '+z;});}
function swNow(){return sw.elapsed+(sw.running?performance.now()-sw.startedAt:0);}
function renderLaps(){const stats=C.lapStats(sw.laps);const fast=C.fastestLap(sw.laps);
 $('#lapList').innerHTML=stats.slice().reverse().map(l=>'<div class="card"><div class="row">'+
  '<strong class="grow">Lap '+l.n+(l.n===fast?' <span class="badge okb">fastest</span>':'')+'</strong>'+
  '<span>'+C.formatStopwatch(l.lap)+'</span><span class="muted">total '+C.formatStopwatch(l.total)+'</span></div></div>').join('');}
function beep(){try{const ctx=new (window.AudioContext||window.webkitAudioContext)();let t=ctx.currentTime;
 for(let i=0;i<3;i++){const o=ctx.createOscillator();const g=ctx.createGain();o.frequency.value=880;
  g.gain.setValueAtTime(0.18,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.35);
  o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+0.4);t+=0.45;}setTimeout(()=>{try{ctx.close();}catch(_){}},2000);}catch(_){}}
function tick(){updateClocks();$('#swDisplay').textContent=C.formatStopwatch(swNow());
 if(cd.running){cd.remaining=Math.max(0,cd.endsAt-performance.now());
  if(cd.remaining<=0){cd.running=false;cd.done=true;$('#cdToggle').textContent='Start countdown';
   $('#cdStatus').textContent='Time is up.';beep();toast('Countdown finished.');}}
 $('#cdDisplay').textContent=C.formatCountdown(cd.remaining);
 $('#cdDisplay').className='big-time'+(cd.done?' neg':'');}
function setCountdown(ms){cd.duration=ms;cd.remaining=ms;cd.running=false;cd.done=false;
 $('#cdMin').value=Math.floor(ms/60000);$('#cdSec').value=Math.floor(ms/1000)%60;
 $('#cdToggle').textContent='Start countdown';$('#cdStatus').textContent='';save();tick();}
function initApp(){load();
 $('#zoneSelect').innerHTML=C.ZONES.map(z=>'<option value="'+esc(z)+'">'+esc(C.zoneLabel(z))+' ('+esc(z)+')</option>').join('');
 $('#addZone').addEventListener('click',()=>{const z=$('#zoneSelect').value;
  if(zones.includes(z)){toast('That clock is already shown.');return;}
  if(zones.length>=24){toast('Clock limit reached (24).');return;}
  zones.push(z);save();renderClocks();});
 $('#swToggle').addEventListener('click',()=>{if(sw.running){sw.elapsed=swNow();sw.running=false;$('#swToggle').textContent='Resume';}
  else{sw.startedAt=performance.now();sw.running=true;$('#swToggle').textContent='Pause';}
  $('#swLap').disabled=!sw.running;tick();});
 $('#swLap').addEventListener('click',()=>{if(!sw.running)return;if(sw.laps.length>=1000){toast('Lap limit reached (1,000). Copy laps, then reset.');return;}sw.laps.push(Math.round(swNow()));renderLaps();});
 $('#swReset').addEventListener('click',async()=>{if((sw.laps.length||swNow()>0)&&!await confirmDialog('Reset stopwatch','Clear the stopwatch and '+sw.laps.length+' laps?','Reset'))return;
  sw={running:false,startedAt:0,elapsed:0,laps:[]};$('#swToggle').textContent='Start';$('#swLap').disabled=true;renderLaps();tick();});
 $('#swCopy').addEventListener('click',()=>{if(!sw.laps.length){toast('No laps to copy.');return;}
  copyText(C.lapStats(sw.laps).map(l=>'Lap '+l.n+': '+C.formatStopwatch(l.lap)+' (total '+C.formatStopwatch(l.total)+')').join('\n'),'Laps copied.');});
 $$('[data-preset]').forEach(b=>b.addEventListener('click',()=>setCountdown(Number(b.dataset.preset)*1000)));
 $('#cdToggle').addEventListener('click',()=>{if(cd.running){cd.remaining=Math.max(0,cd.endsAt-performance.now());
   cd.running=false;$('#cdToggle').textContent='Resume countdown';$('#cdStatus').textContent='Paused.';tick();return;}
  if(cd.done||cd.remaining<=0){const ms=C.parseCountdown($('#cdMin').value,$('#cdSec').value);
   if(ms==null){toast('Set a countdown between 1 second and 24 hours.');return;}setCountdown(ms);}
  else{const ms=C.parseCountdown($('#cdMin').value,$('#cdSec').value);
   if(ms!=null&&ms!==cd.duration&&cd.remaining===cd.duration)setCountdown(ms);}
  cd.endsAt=performance.now()+cd.remaining;cd.running=true;cd.done=false;
  $('#cdToggle').textContent='Pause countdown';$('#cdStatus').textContent='Counting down…';tick();});
 $('#cdReset').addEventListener('click',()=>{const ms=C.parseCountdown($('#cdMin').value,$('#cdSec').value);
  setCountdown(ms==null?cd.duration:ms);});
 setCountdown(cd.duration);renderClocks();renderLaps();setInterval(tick,250);tick();}
