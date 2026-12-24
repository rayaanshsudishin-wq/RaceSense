import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {delta,compareWarning,validSnapshot,freshness} from "../web-dashboard/data.mjs";
const fixture=JSON.parse(readFileSync(new URL("../web-dashboard/demo-data.json",import.meta.url)));
test("fictional runs span days and use identical comparison protocol",()=>{
 assert.equal(validSnapshot(fixture,"synthetic"),true);assert.notEqual(fixture.runs[0].test_date,fixture.runs[1].test_date);
 assert.equal(compareWarning(...fixture.runs),""); assert.ok(Math.abs(delta(fixture.runs[0].speed_peak_kmh,fixture.runs[1].speed_peak_kmh)-2.7)<1e-10);
 assert.ok(Math.abs(delta(fixture.runs[0].time_to_5_kmh_s,fixture.runs[1].time_to_5_kmh_s)+.3)<1e-10);
});
test("null is not zero, mismatches flagged",()=>{assert.equal(delta(null,5),null);assert.ok(compareWarning(fixture.runs[0],{...fixture.runs[1],protocol:"Other"}));});
test("live and archived and stale and offline differentiated",()=>{
 assert.match(freshness(fixture),/not live/);
 const p={...fixture,mode:"public_demo",demo_active:true};const t=Date.parse(p.latest.captured_at);
 assert.match(freshness(p,t),/^Live/);assert.match(freshness(p,t+11000),/^Stale/);
 assert.match(freshness(p,t,true),/^Offline/);assert.match(freshness({...p,demo_active:false},t),/^Archived/);
 assert.equal(validSnapshot(fixture,"public_demo"),false);
});
test("duplicate IDs or unordered chart rejected; null chart gap allowed",()=>{
 const x=structuredClone(fixture);x.runs.push(x.runs[0]);assert.equal(validSnapshot(x,"synthetic"),false);
 const y=structuredClone(fixture);y.runs[0].chart[2].t_s=0;assert.equal(validSnapshot(y,"synthetic"),false);
 const z=structuredClone(fixture);z.runs[0].chart[2].speed_kmh=null;assert.equal(validSnapshot(z,"synthetic"),true);
});
