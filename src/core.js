'use strict';
(function(root){
function esc(s){return String(s==null?'':s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));}
const ZONES=['UTC','Europe/London','Europe/Berlin','Europe/Paris','Europe/Istanbul','Asia/Tehran','Asia/Dubai','Asia/Karachi','Asia/Kolkata','Asia/Singapore','Asia/Shanghai','Asia/Tokyo','Australia/Sydney','Pacific/Auckland','America/New_York','America/Chicago','America/Denver','America/Los_Angeles','America/Toronto','America/Sao_Paulo','Africa/Cairo','Africa/Lagos','Africa/Johannesburg'];
function pad(n){return String(n).padStart(2,'0');}
function formatStopwatch(ms){const v=Math.max(0,Math.floor(Number(ms)||0));const tenths=Math.floor(v/100)%10;
 const s=Math.floor(v/1000)%60,m=Math.floor(v/60000)%60,h=Math.floor(v/3600000);
 return (h>0?h+':'+pad(m):pad(m))+':'+pad(s)+'.'+tenths;}
function formatCountdown(ms){const v=Math.max(0,Math.ceil((Number(ms)||0)/1000));
 const s=v%60,m=Math.floor(v/60)%60,h=Math.floor(v/3600);
 return (h>0?h+':'+pad(m):pad(m))+':'+pad(s);}
function parseCountdown(min,sec){if(min===''||sec===''||min==null||sec==null)return null;const m=Number(min),s=Number(sec);
 if(!Number.isInteger(m)||!Number.isInteger(s))return null;
 if(m<0||m>1440||s<0||s>59)return null;
 const total=m*60+s;return total>0&&total<=86400?total*1000:null;}
function lapStats(laps){return (laps||[]).map((total,i)=>({n:i+1,total,lap:i===0?total:total-laps[i-1]}));}
function fastestLap(laps){if(!laps||laps.length<2)return null;const stats=lapStats(laps);
 return stats.reduce((best,l)=>l.lap<best.lap?l:best,stats[0]).n;}
function zoneLabel(zone){return String(zone||'').split('/').pop().replace(/_/g,' ');}
function sanitizeZones(input){const list=Array.isArray(input)?input:[];
 return Array.from(new Set(list.filter(z=>ZONES.includes(z)))).slice(0,24);}
const api={esc,ZONES,formatStopwatch,formatCountdown,parseCountdown,lapStats,fastestLap,zoneLabel,sanitizeZones};
if(typeof module!=='undefined'&&module.exports)module.exports=api;root.TimerCore=api;
})(typeof window!=='undefined'?window:globalThis);
