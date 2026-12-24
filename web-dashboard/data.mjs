export const finiteOrNull = value => typeof value === "number" && Number.isFinite(value) ? value : null;
export function delta(a,b) {
  return finiteOrNull(a) === null || finiteOrNull(b) === null ? null : b-a;
}
export function compareWarning(a,b) {
  return a.protocol !== b.protocol || a.surface !== b.surface || a.metric_version !== b.metric_version
    ? "Different test conditions or metric versions. Interpret differences with caution." : "";
}
export function freshness(data, now=Date.now(), failed=false) {
  if (failed) return "Offline · last retrieved data";
  if (!data) return "Waiting for data";
  if (data.mode==="synthetic") return "Synthetic preview · not live";
  if (!data.demo_active) return "Archived · demo inactive";
  const t=Date.parse(data.latest?.captured_at??"");
  if (!Number.isFinite(t) || t>now+2000 || now-t>10000) return "Stale · no recent sample";
  return "Live · approved demo feed";
}
export function validSnapshot(data, mode) {
  return !!data && data.schema_version===1 && data.mode===mode &&
    Array.isArray(data.runs) && data.runs.length<=20 &&
    data.runs.every(r=>r && typeof r.id==="string" && typeof r.label==="string" &&
      Array.isArray(r.chart) && r.chart.length<=2000 &&
      r.chart.every(p=>typeof p.t_s==="number" && Number.isFinite(p.t_s) && p.t_s>=0 && (p.speed_kmh===null || (finiteOrNull(p.speed_kmh)!==null && p.speed_kmh>=0))) &&
      r.chart.every((p,i)=>i===0 || p.t_s>r.chart[i-1].t_s)) &&
    new Set(data.runs.map(r=>r.id)).size===data.runs.length;
}
