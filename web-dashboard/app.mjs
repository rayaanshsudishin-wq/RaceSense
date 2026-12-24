import {finiteOrNull,delta,compareWarning,freshness,validSnapshot} from "./data.mjs";
const $=id=>document.getElementById(id);
const aSelect=$("run-a"),bSelect=$("run-b");
let cfg=null,data=null,failed=false,errors=0,timer=null;
const num=(v,d=1)=>finiteOrNull(v)===null?"—":v.toFixed(d);
function element(tag,value){const n=document.createElement(tag);n.textContent=value;return n;}
function renderStatus(){
  const s=freshness(data,Date.now(),failed);
  $("status").textContent=s;$("status").classList.toggle("live",s.startsWith("Live"));
}
function renderMetrics(){
  const latest=data?.latest;
  $("last-run").textContent=latest ? "Run "+(latest.run_id??"unknown") : "No available sample";
  $("metrics").replaceChildren(...[
    ["Wheel speed",latest?.wheel_speed_kmh,"km/h",1],["Wheel RPM",latest?.wheel_rpm,"rpm",0],
    ["Distance",latest?.distance_m,"m",1],["Casing temperature",latest?.temp_c,"°C",1]
  ].map(([name,v,unit,d])=>{const n=element("div","");n.className="metric";n.append(element("span",name),element("strong",num(v,d)),element("small",unit));return n;}));
}
const columns=[
 ["Peak speed (km/h)","speed_peak_kmh",1],["Time to peak (s)","time_to_peak_s",1],
 ["Time to 5 km/h (s)","time_to_5_kmh_s",1],["Distance (m)","distance_m",1],
 ["Casing temp rise (°C)","temp_rise_c",1],["Ambient temp (°C)","ambient_c",1],
 ["Sample coverage (%)","sample_coverage_pct",1],
 ["Test date","test_date"],["Protocol","protocol"],["Surface","surface"],["Weather","weather_label"],["Metric version","metric_version"]
];
function draw(a,b){
 const canvas=$("chart"), rect=canvas.getBoundingClientRect(), device=Math.min(window.devicePixelRatio||1,2);
 const w=rect.width,h=rect.height;if(w<50||h<50)return;
 canvas.width=Math.round(w*device);canvas.height=Math.round(h*device);
 const c=canvas.getContext("2d");c.scale(device,device);c.clearRect(0,0,w,h);
 const L=47,R=15,T=15,B=31,rs=[a,b].filter(Boolean);
 const maxT=Math.max(1,...rs.flatMap(r=>r.chart.map(p=>p.t_s)));
 const maxV=Math.max(5,Math.ceil(Math.max(0,...rs.flatMap(r=>r.chart.map(p=>p.speed_kmh??0)))/5)*5);
 const x=t=>L+t/maxT*(w-L-R),y=v=>h-B-v/maxV*(h-T-B);
 c.font="11px system-ui";c.lineWidth=1;c.fillStyle="#a7b6c8";c.strokeStyle="#344153";c.textAlign="right";
 for(let i=0;i<=4;i++){const v=maxV*i/4;c.beginPath();c.moveTo(L,y(v));c.lineTo(w-R,y(v));c.stroke();c.fillText(v.toFixed(1),L-6,y(v)+4);}
 c.textAlign="center";for(let i=0;i<=4;i++){const t=maxT*i/4;c.fillText(t.toFixed(1)+"s",x(t),h-9);}
 rs.forEach((r,i)=>{c.strokeStyle=i===0?"#52dce2":"#ffaf68";c.lineWidth=2.5;c.beginPath();let active=false;
 for(const p of r.chart){if(p.speed_kmh===null){active=false;continue;}const px=x(p.t_s),py=y(p.speed_kmh);if(active)c.lineTo(px,py);else c.moveTo(px,py);active=true;}c.stroke();});
}
function selected(){return [data?.runs.find(r=>r.id===aSelect.value),data?.runs.find(r=>r.id===bSelect.value)];}
function renderComparison(){
 const [a,b]=selected();
 $("head-a").textContent=a?.label??"Reference";$("head-b").textContent=b?.label??"Comparison";
 $("legend").replaceChildren(...[a,b].filter(Boolean).map(r=>element("span",r.label)));
 $("warning").textContent=a&&b?(a.id===b.id?"Choose distinct runs for a cross-run comparison.":compareWarning(a,b)):"Select two available runs.";
 $("comparisons").replaceChildren(...columns.map(([label,key,d])=>{
  const tr=element("tr",""),th=element("th",label);th.scope="row";
  const v1=a?.[key],v2=b?.[key],dd=d===undefined?null:delta(v1,v2);
  tr.append(th,element("td",d===undefined?String(v1??"—"):num(v1,d)),element("td",d===undefined?String(v2??"—"):num(v2,d)),element("td",dd===null?"—":(dd>0?"+":"")+num(dd,d)));return tr;
 }));
 draw(a,b);
}
function render(){
 renderStatus();renderMetrics();
 const old=[aSelect.value,bSelect.value];
 [aSelect,bSelect].forEach((sel,i)=>{
   sel.replaceChildren(...(data?.runs??[]).map(r=>{const n=element("option",r.label+" · "+(r.test_date??"Unknown date"));n.value=r.id;return n;}));
   if(data?.runs.some(r=>r.id===old[i]))sel.value=old[i];else if(sel.options.length)sel.selectedIndex=Math.min(i,sel.options.length-1);
 });
 renderComparison();
}
async function poll(){
 clearTimeout(timer);
 if(document.hidden)return;
 try{
  const url=cfg.mode==="synthetic"?"./demo-data.json":cfg.api_url;
  const res=await fetch(url,{cache:"no-store",credentials:"omit",signal:AbortSignal.timeout(7000)});
  if(!res.ok)throw Error("HTTP "+res.status);
  const payload=await res.json();if(!validSnapshot(payload,cfg.mode))throw Error("Unexpected snapshot schema");
  data=payload;failed=false;errors=0;render();
 }catch(e){failed=true;errors++;renderStatus();if(!data)render();}
 if(cfg.mode==="public_demo"||failed)timer=setTimeout(poll,Math.min(60000,5000*2**Math.min(errors,4)));
}
aSelect.addEventListener("change",renderComparison);bSelect.addEventListener("change",renderComparison);
window.addEventListener("resize",()=>draw(...selected()));
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&cfg?.mode==="public_demo")poll();else clearTimeout(timer);});
setInterval(renderStatus,1000);
(async()=>{
 try{const res=await fetch("./config.json",{cache:"no-store"});if(!res.ok)throw Error("Configuration missing");cfg=await res.json();
 if(!["synthetic","public_demo"].includes(cfg.mode))throw Error("Unknown mode");
 if(cfg.mode==="public_demo"){const u=new URL(cfg.api_url);if(u.protocol!=="https:"||u.username||u.password||u.search||u.hash||!u.pathname.endsWith("/api/v1/public/demo/snapshot"))throw Error("Invalid demo API URL");}
 await poll();
 }catch(e){cfg=null;failed=true;render();$("status").textContent="Configuration unavailable";}
})();
