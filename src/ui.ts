export const indexHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Signal Nest</title>
  <style>
    body{font-family:Inter,system-ui,Arial,sans-serif;background:#0f172a;color:#e2e8f0;margin:0;padding:32px} h1{margin:0 0 6px}.grid{display:grid;grid-template-columns:380px 1fr;gap:24px}.card{background:#111c33;border:1px solid #24324f;border-radius:14px;padding:18px;box-shadow:0 10px 30px #0004}label{display:block;margin-top:12px;color:#93a4bd;font-size:13px}input,select{width:100%;box-sizing:border-box;margin-top:6px;padding:10px;border-radius:10px;border:1px solid #334155;background:#0b1220;color:#e2e8f0}button{margin-top:14px;border:0;border-radius:10px;background:#38bdf8;color:#082f49;font-weight:700;padding:10px 14px;cursor:pointer}.muted{color:#94a3b8}.alert{border-left:4px solid #fb7185;margin:12px 0;padding:12px;background:#172036;border-radius:10px}.read{opacity:.55;border-left-color:#64748b}.pill{font-size:12px;background:#334155;padding:3px 8px;border-radius:99px}.payload{white-space:pre-wrap;background:#0b1220;padding:10px;border-radius:8px;overflow:auto}.project{padding:10px;border-bottom:1px solid #24324f}.ok{color:#86efac}.small{font-size:12px}</style>
</head>
<body>
  <h1>Signal Nest</h1><p class="muted">Webhook/API signals into live alerts.</p>
  <div class="grid">
    <section class="card">
      <h2>Create monitored feed</h2>
      <form id="projectForm">
        <label>Name<input name="name" value="Checkout Monitor" required /></label>
        <label>Source Type<select name="sourceType"><option value="webhook">Webhook</option><option value="poll">API Polling</option></select></label>
        <label>Endpoint (required for polling)<input name="endpoint" placeholder="https://example.com/status.json" /></label>
        <label>Rule Expression<input name="ruleExpr" value='status == "down"' required /></label>
        <button>Create feed</button>
      </form>
      <h2>Feeds</h2><div id="projects"></div>
    </section>
    <section class="card">
      <h2>Live Alert Board <span id="live" class="pill">connecting</span></h2>
      <div id="alerts"></div>
    </section>
  </div>
<script>
const $ = (id)=>document.getElementById(id);
async function json(url, opts){ const r = await fetch(url, opts); if(!r.ok) throw new Error(await r.text()); return r.json(); }
function esc(s){return String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));}
function renderAlert(a, prepend=false){
  const div=document.createElement('div'); div.className='alert '+(a.readAt?'read':''); div.id='alert-'+a.id;
  div.innerHTML='<div><b>'+esc(a.message)+'</b> <span class="pill">'+esc(a.severity)+'</span></div><div class="muted small">'+new Date(a.createdAt).toLocaleString()+' · project #'+a.projectId+'</div><pre class="payload">'+esc(JSON.stringify(a.payload,null,2))+'</pre><button onclick="markRead('+a.id+')">Mark read</button>';
  prepend ? $('alerts').prepend(div) : $('alerts').appendChild(div);
}
async function loadAlerts(){ $('alerts').innerHTML=''; (await json('/api/alerts')).forEach(a=>renderAlert(a)); }
async function loadProjects(){ const ps=await json('/api/projects'); $('projects').innerHTML=ps.map(p=>'<div class="project"><b>'+esc(p.name)+'</b> <span class="pill">'+p.sourceType+'</span><div class="muted small">Rule: '+esc(p.ruleExpr)+'</div><div class="small">Webhook: <code>POST /webhooks/'+p.id+'</code></div>'+(p.endpoint?'<div class="muted small">Endpoint: '+esc(p.endpoint)+'</div>':'')+'</div>').join(''); }
$('projectForm').addEventListener('submit', async e=>{ e.preventDefault(); const data=Object.fromEntries(new FormData(e.target).entries()); await json('/api/projects',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)}); await loadProjects(); });
async function markRead(id){ await fetch('/api/alerts/'+id+'/read',{method:'PATCH'}); const el=$('alert-'+id); if(el) el.classList.add('read'); }
const es=new EventSource('/api/alerts/stream'); es.onopen=()=>{$('live').textContent='live';$('live').classList.add('ok')}; es.onerror=()=>{$('live').textContent='reconnecting'}; es.onmessage=(ev)=>renderAlert(JSON.parse(ev.data), true);
loadProjects(); loadAlerts();
</script>
</body></html>`;
