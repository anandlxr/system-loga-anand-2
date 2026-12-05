const $ = id => document.getElementById(id);
const api = async (url, options={}) => {
  const r = await fetch(url,{headers:{"Content-Type":"application/json"},...options});
  const data = await r.json().catch(()=>({detail:"Unexpected server response"}));
  if(!r.ok) throw new Error(data.detail || "Request failed");
  return data;
};
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2800)}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function refresh(){
 try{
  const [o,incs,audit]=await Promise.all([api("/api/overview"),api("/api/incidents"),api("/api/audit")]);
  const s=o.service;
  $("status").textContent=s.status.toUpperCase();$("status").className=s.status==="healthy"?"healthy":"degraded";
  $("cpu").textContent=s.cpu.toFixed(1)+"%";$("memory").textContent=s.memory.toFixed(1)+"%";
  $("latency").textContent=Math.round(s.latency_ms)+" ms";$("errors").textContent=s.error_rate.toFixed(1)+"%";
  $("active").textContent=o.active_incidents;$("cpuBar").style.width=s.cpu+"%";$("memoryBar").style.width=s.memory+"%";
  $("updated").textContent="Last updated "+new Date(o.time).toLocaleTimeString();
  $("incidents").innerHTML=incs.length?incs.map(i=>`<div class="incident"><div class="incident-top"><b>#${i.id} · ${esc(i.title)}</b><span class="pill ${i.status==='resolved'?'resolved':''}">${esc(i.status.toUpperCase())}</span></div><p>${esc(i.severity)} severity · ${new Date(i.created_at).toLocaleString()}</p><button onclick="showDiagnosis(${i.id})">View analysis</button>${i.status==='awaiting_approval'?`<button class="primary" onclick="approve(${i.id})">Approve recovery</button>`:''}${i.status==='recovering'?`<button class="primary" onclick="verify(${i.id})">Verify recovery</button>`:''}</div>`).join(""):'<p class="muted">No incidents. The service is currently within normal thresholds.</p>';
  $("audit").innerHTML=audit.length?audit.map(x=>`<div class="audit-row"><span>${new Date(x.created_at).toLocaleTimeString()}</span><b>${esc(x.event)}</b><span>${esc(x.details)}</span></div>`).join(""):'<p class="muted">No actions recorded.</p>';
 }catch(e){toast(e.message)}
}
async function simulate(){try{const r=await api("/api/simulate/failure",{method:"POST"});toast(r.message);await refresh()}catch(e){toast(e.message)}}
async function resetMetrics(){try{const r=await api("/api/simulate/normal",{method:"POST"});toast(r.message);await refresh()}catch(e){toast(e.message)}}
async function scan(){try{const r=await api("/api/scan",{method:"POST"});if(r.detected){toast("Incident detected. Review the diagnosis and approve recovery when ready.");showDiagnosis(r.incident.id)}else{toast(r.message);$("diagnosis").innerHTML='<p class="muted">'+esc(r.message)+'</p>'}await refresh()}catch(e){toast(e.message)}}
async function approve(id){if(!confirm("Approve the simulated service restart for incident #"+id+"?"))return;try{const r=await api(`/api/incidents/${id}/approve`,{method:"POST",body:JSON.stringify({approved_by:"Dashboard operator"})});toast(r.message);await refresh();showDiagnosis(id)}catch(e){toast(e.message)}}
async function verify(id){try{const r=await api(`/api/incidents/${id}/verify`,{method:"POST"});toast(r.message);await refresh();showDiagnosis(id)}catch(e){toast(e.message)}}
async function showDiagnosis(id){try{const i=await api("/api/incidents");const x=i.find(v=>v.id===id);if(!x)return;$("diagnosis").innerHTML=`<h3>Incident #${x.id}: ${esc(x.title)}</h3><p><b>Diagnosis:</b> ${esc(x.diagnosis)}</p><p><b>Evidence:</b></p><ul>${JSON.parse(x.evidence||"[]").map(e=>`<li>${esc(e)}</li>`).join("")}</ul><p><b>Recommended action:</b> ${esc(x.recommendation)}</p><p><b>Executed action:</b> ${esc(x.action||"Not executed")}</p><p><b>Verification:</b> ${esc(x.verification||"Pending")}</p>`}catch(e){toast(e.message)}}
refresh();setInterval(refresh,4000);
