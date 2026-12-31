'use strict';const test=require('node:test');const assert=require('node:assert');const C=require('../src/core.js');
test('formatStopwatch tenths, hours, negative clamp',()=>{assert.strictEqual(C.formatStopwatch(0),'00:00.0');
 assert.strictEqual(C.formatStopwatch(61234),'01:01.2');assert.strictEqual(C.formatStopwatch(3661000),'1:01:01.0');
 assert.strictEqual(C.formatStopwatch(-500),'00:00.0');});
test('formatCountdown ceilings partial seconds',()=>{assert.strictEqual(C.formatCountdown(300000),'05:00');
 assert.strictEqual(C.formatCountdown(299500),'05:00');assert.strictEqual(C.formatCountdown(1000),'00:01');
 assert.strictEqual(C.formatCountdown(3600000),'1:00:00');assert.strictEqual(C.formatCountdown(0),'00:00');});
test('parseCountdown bounds',()=>{assert.strictEqual(C.parseCountdown(5,0),300000);
 assert.strictEqual(C.parseCountdown(0,0),null);assert.strictEqual(C.parseCountdown(0,60),null);
 assert.strictEqual(C.parseCountdown(-1,30),null);assert.strictEqual(C.parseCountdown(1440,0),86400000);
 assert.strictEqual(C.parseCountdown('x',10),null);});
test('lapStats and fastestLap',()=>{const laps=[10000,25000,33000];const s=C.lapStats(laps);
 assert.deepStrictEqual(s.map(l=>l.lap),[10000,15000,8000]);assert.strictEqual(C.fastestLap(laps),3);
 assert.strictEqual(C.fastestLap([10000]),null);assert.strictEqual(C.fastestLap([]),null);});
test('zones sanitize allowlist and dedupe',()=>{assert.deepStrictEqual(C.sanitizeZones(['UTC','UTC','Mars/Olympus','Asia/Tehran']),['UTC','Asia/Tehran']);
 assert.strictEqual(C.zoneLabel('America/New_York'),'New York');assert.ok(C.ZONES.includes('Asia/Tehran'));});

test('regression: countdown integers only',()=>{
 assert.strictEqual(C.parseCountdown(1.5,30),null);assert.strictEqual(C.parseCountdown('',30),null);
 assert.strictEqual(C.parseCountdown(1,30),90000);assert.strictEqual(C.parseCountdown(1440,1),null);});
