const app=document.querySelector('#app'), overlay=document.querySelector('#overlay');
const icons={
  cube:'<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/>',
  grid:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  file:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h7"/>',
  users:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-3c0-5 14-5 14 0v3M16 4a4 4 0 0 1 0 8m2 3c3 1 4 2 4 6"/>',
  send:'<path d="m22 2-7 20-4-9-9-4zM22 2 11 13"/>',
  chart:'<path d="M3 3v18h18M7 16l4-5 4 3 6-9"/>',
  cart:'<path d="M2 4h3l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>',
  spark:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
  check:'<path d="M20 7 9 18l-5-5"/>',
  scale:'<path d="M12 3v18M5 21h14M3 8l9-3 9 3M3 8l-2 6h6zM21 8l-3 6h6z"/>',
  moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  plus:'<path d="M12 4v16M4 12h16"/>'
};
const ico=n=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(icons[n]||icons.file)+'</svg>';
const brand='<span class="brand"><span class="logo">'+ico('cube')+'</span>Procure<b>AI</b></span>';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
const landed=q=>Number(q.unitPrice||0)*Number(q.quantity||0)*(1+Number(q.tax||0)/100)+Number(q.freight||0);
const navs=[['dashboard','Dashboard','grid'],['requests','Purchase requests','file'],['suppliers','Suppliers','users'],['rfqs','RFQs','send'],['quotes','Quotations','file'],['compare','Compare quotes','scale'],['orders','Purchase orders','cart'],['approvals','Approvals','check'],['analytics','Analytics','chart'],['assistant','AI assistant','spark']];
const features=[
 ['users','Supplier discovery','Find suppliers by category, location and certifications.'],
 ['file','Purchase requests','Capture specifications, budgets and approval status.'],
 ['send','RFQ management','Create requests for quotation and track deadlines.'],
 ['spark','Quote extraction','Review quote details in a structured workspace.'],
 ['scale','Comparison engine','Compare landed costs and delivery times side by side.'],
 ['cart','Purchase orders','Turn selected quotations into purchase orders.'],
 ['chart','Analytics & reports','Track spending and procurement activity.'],
 ['check','Approval workflows','Review decisions and keep a record of changes.']
];
let db=null, page='home', query='', chat=[{role:'bot',text:'Ask me about suppliers, quotes, RFQs or spending in this demo workspace.'}], annual=false;
let dark=localStorage.getItem('procure-theme')==='dark';
document.body.classList.toggle('dark',dark);
async function api(url,method='GET',data){
 const res=await fetch(url,{method,headers:{'Content-Type':'application/json'},...(data!==undefined?{body:JSON.stringify(data)}:{})});
 const result=await res.json();if(!res.ok)throw Error(result.error||'Request failed');return result;
}
async function refresh(){db=await api('/api/workspace');}
function toast(message){const t=document.querySelector('#toast');t.textContent=message;t.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.display='none',3500);}
function go(p){page=p;query='';overlay.innerHTML='';location.hash=p==='home'?'home':'workspace/'+p;render();window.scrollTo(0,0);}
function route(){const h=location.hash.slice(1);if(h.startsWith('workspace/')){const p=h.split('/')[1];page=navs.some(n=>n[0]===p)?p:'dashboard';}else page='home';render();}
window.addEventListener('hashchange',route);
function home(){
 const links='<a href="#platform">Platform</a><a href="#how">How it works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a>';
 app.innerHTML='<header class="top"><div class="wrap nav"><a href="#home">'+brand+'</a><nav class="navlinks">'+links+'</nav><div class="actions"><button class="iconbtn" data-action="theme" aria-label="Toggle theme">'+ico('moon')+'</button><button class="btn" data-go="dashboard">Open workspace '+ico('arrow')+'</button><button class="iconbtn menuToggle" data-action="menu" aria-label="Menu">'+ico('menu')+'</button></div></div><nav id="mobileNav" hidden></nav></header>'+
 '<section class="hero"><div class="wrap heroGrid"><div><span class="eyebrow"><i class="dot"></i> AI-NATIVE PROCUREMENT OS</span><h1>Transform industrial procurement with AI</h1><p>One workspace for purchase requests, supplier discovery, RFQs and quotation comparison. Make confident buying decisions with ProcureAI.</p><div class="actions"><button class="btn" data-go="dashboard">Explore workspace '+ico('arrow')+'</button><a class="btn ghost" href="#how">How it works</a></div><div class="metrics"><div class="metric"><strong>4.2 days</strong><span>Avg. RFQ cycle</span></div><div class="metric"><strong>38%</strong><span>Landed cost saved</span></div><div class="metric"><strong>99.2%</strong><span>Extraction accuracy</span></div></div><div class="fine">ILLUSTRATIVE FIGURES</div></div>'+
 '<div class="preview"><div class="previewHead"><b>QUOTATION COMPARISON</b><span class="tag">✦ AI SCORED</span></div><p style="font-size:13px;color:#a7bad3">RFQ-2041 · M8 hex bolts, zinc plated</p>'+
 [['Bharat Fasteners','4 days','₹41.20',true],['Nordbolt GmbH','9 days','₹44.60',false],['Precision Works Co.','12 days','₹38.90',false]].map(q=>'<div class="quoteLine '+(q[3]?'best':'')+'"><div><strong>'+q[0]+'</strong><small>Lead time · '+q[1]+'</small></div><div class="price">'+q[2]+'<small>per unit</small></div></div>').join('')+
 '<div class="why"><b>✦ WHY THIS SUPPLIER</b>Bharat Fasteners offers a short lead time and a competitive landed cost after freight and taxes.</div><div class="fine">ILLUSTRATIVE INTERFACE</div></div></div></section>'+
 '<section class="section" id="platform"><div class="wrap"><span class="eyebrow">THE PLATFORM</span><h2>Every step of industrial buying, in one system</h2><p class="intro">Keep requests, supplier offers and purchasing decisions together in one workspace.</p><div class="grid">'+features.map(f=>'<article class="card"><div class="featureIcon">'+ico(f[0])+'</div><h3>'+f[1]+'</h3><p>'+f[2]+'</p></article>').join('')+'</div></div></section>'+
 '<section class="section alt" id="how"><div class="wrap"><span class="eyebrow">HOW IT WORKS</span><h2>From request to purchase order</h2><p class="intro">Follow the procurement workflow from the first requirement to the final order.</p><div class="steps">'+[['Raise the requirement','Submit quantity, budget and department.'],['Approve the request','Review the request and its context.'],['Invite suppliers','Create an RFQ and collect offers.'],['Compare and order','Compare landed costs and create a purchase order.']].map((s,i)=>'<div class="step"><b>0'+(i+1)+'</b><h3>'+s[0]+'</h3><p>'+s[1]+'</p></div>').join('')+'</div></div></section>'+
 '<section class="section" id="pricing"><div class="wrap"><span class="eyebrow">PLANS</span><h2>Plans for procurement teams</h2><p class="intro">Illustrative pricing for this demonstration.</p><div class="grid">'+[['Starter','Free','One demo workspace'],['Growth','Custom','Team workflows and analytics'],['Enterprise','Custom','Multi-site procurement']].map(s=>'<article class="card"><h3>'+s[0]+'</h3><h2>'+s[1]+'</h2><p>'+s[2]+'</p><button class="btn small" data-go="dashboard" style="margin-top:12px">Explore demo</button></article>').join('')+'</div></div></section>'+
 '<section class="section alt" id="faq"><div class="wrap faq"><span class="eyebrow">FAQ</span><h2>Common questions</h2>'+[['What can I do in the workspace?','Create requests, suppliers, RFQs and quotes, compare offers and track orders.'],['How are quotes compared?','Landed cost includes unit price multiplied by quantity, tax and freight. Review lead times before choosing.'],['Is the assistant connected to an AI provider?','This demo uses built-in summaries of workspace records.'],['Is the data shared?','This is a shared demonstration workspace. Avoid entering confidential information.']].map(f=>'<details><summary>'+f[0]+'</summary><p>'+f[1]+'</p></details>').join('')+'</div></section>'+
 '<footer class="footer"><div class="wrap row">'+brand+'<span>Industrial procurement workspace · Demo</span><button class="btn small" data-go="dashboard">Open workspace</button></div></footer>';
}
const schema={
 suppliers:[['name','Supplier name'],['category','Category'],['location','Location'],['rating','Rating','number'],['lead','Lead time (days)','number'],['certification','Certification']],
 requests:[['name','Material or product'],['quantity','Quantity','number'],['budget','Budget (₹)','number'],['department','Department'],['status','Status',['Draft','Pending','Approved','Rejected']]],
 rfqs:[['name','RFQ name'],['requestId','Purchase request','requests'],['deadline','Deadline','date'],['status','Status',['Open','Closed','Draft']]],
 quotes:[['name','Quote name'],['supplierId','Supplier','suppliers'],['rfqId','RFQ','rfqs'],['unitPrice','Unit price (₹)','number'],['quantity','Quantity','number'],['tax','Tax %','number'],['freight','Freight (₹)','number'],['lead','Lead time (days)','number'],['status','Status',['Submitted','Reviewed']]],
 orders:[['name','Order number'],['amount','Amount (₹)','number'],['status','Status',['Pending approval','Approved','Ordered','Delivered']]],
 approvals:[['name','Approval name'],['status','Status',['Pending','Approved','Rejected']]]
};
const labels={suppliers:'supplier',requests:'purchase request',rfqs:'RFQ',quotes:'quotation',orders:'purchase order',approvals:'approval'};
function nameOf(k,id){return db?.[k]?.find(x=>x.id===id)?.name||'Unknown';}
function shell(inner){
 app.innerHTML='<div class="shell"><aside class="side"><a href="#home">'+brand+'</a><div class="sideLabel">WORKSPACE</div>'+navs.map(n=>'<button data-go="'+n[0]+'" class="'+(page===n[0]?'active':'')+'" title="'+n[1]+'">'+ico(n[2])+'<span class="navText">'+n[1]+'</span></button>').join('')+'</aside><main class="main"><div class="bar"><div><strong>ProcureAI workspace</strong> <span class="tag">Demo</span></div><div class="actions"><button class="iconbtn" data-action="theme" aria-label="Toggle theme">'+ico('moon')+'</button><a class="btn ghost small" href="#home">Home</a></div></div><div class="content">'+inner+'</div></main></div>';
}
function heading(title,sub,action=''){return '<div class="between"><div><h1>'+title+'</h1><p class="sub">'+sub+'</p></div>'+action+'</div>';}
function stat(label,value,icon){return '<div class="card stat"><div class="featureIcon">'+ico(icon)+'</div><strong>'+esc(value)+'</strong><span>'+label+'</span></div>';}
function dashboard(){
 const spend=db.orders.reduce((s,o)=>s+Number(o.amount||0),0);
 return heading('Procurement dashboard','Overview of your shared demo workspace.')+
 '<div class="stats">'+stat('Purchase requests',db.requests.length,'file')+stat('Open RFQs',db.rfqs.filter(x=>x.status==='Open').length,'send')+stat('Suppliers',db.suppliers.length,'users')+stat('Order value',money(spend),'cart')+'</div>'+
 '<div class="card panel"><div class="between"><h2>Recent activity</h2><button class="btn small" data-go="requests">View requests</button></div>'+db.activities.slice(0,8).map(a=>'<div class="between" style="padding:12px 0;border-bottom:1px solid var(--line)"><span>'+esc(a.name)+'</span><small class="muted">'+new Date(a.created).toLocaleString()+'</small></div>').join('')+'</div>'+
 '<div class="card panel"><div class="between"><h2>Quotation comparison</h2><button class="btn small" data-go="compare">Compare quotes</button></div><p class="sub">Review the current offers by landed cost and delivery time.</p>'+comparison()+'</div>';
}
function comparison(){
 const qs=[...db.quotes].sort((a,b)=>landed(a)-landed(b));
 if(!qs.length)return '<div class="empty">No quotations yet.</div>';
 return '<div class="tableWrap"><table><thead><tr><th>Supplier</th><th>RFQ</th><th>Unit price</th><th>Landed cost</th><th>Lead time</th><th></th></tr></thead><tbody>'+qs.map(q=>'<tr><td>'+esc(nameOf('suppliers',q.supplierId))+'</td><td>'+esc(nameOf('rfqs',q.rfqId))+'</td><td>'+money(q.unitPrice)+'</td><td>'+money(landed(q))+'</td><td>'+esc(q.lead)+' days</td><td><button class="linkbtn" data-award="'+esc(q.id)+'">Create PO</button></td></tr>').join('')+'</tbody></table></div>';
}
function list(kind){
 const title=navs.find(n=>n[0]===kind)[1];
 return heading(title,'Manage '+title.toLowerCase()+' in the workspace.','<button class="btn" data-create="'+kind+'">'+ico('plus')+' Add '+labels[kind]+'</button>')+
 '<div class="card panel"><input class="search" id="search" placeholder="Search '+title.toLowerCase()+'" value="'+esc(query)+'"><div id="records">'+recordTable(kind)+'</div></div>';
}
function recordTable(kind){
 const cols=schema[kind], rows=db[kind].filter(x=>cols.some(([k])=>String(x[k]??'').toLowerCase().includes(query.toLowerCase())));
 const display=(x,k,t)=>['suppliers','requests','rfqs'].includes(t)?esc(nameOf(t,x[k])):k==='amount'||k==='budget'||k==='unitPrice'||k==='freight'?money(x[k]):k==='status'?'<span class="pill">'+esc(x[k])+'</span>':esc(x[k]);
 if(!rows.length)return '<div class="empty">No matching records.</div>';
 return '<div class="tableWrap"><table><thead><tr>'+cols.map(c=>'<th>'+c[1]+'</th>').join('')+'<th>Actions</th></tr></thead><tbody>'+rows.map(x=>'<tr>'+cols.map(([k,l,t])=>'<td>'+display(x,k,t)+'</td>').join('')+'<td><button class="linkbtn" data-edit="'+kind+'" data-id="'+esc(x.id)+'">Edit</button><button class="linkbtn danger" data-delete="'+kind+'" data-id="'+esc(x.id)+'">Delete</button></td></tr>').join('')+'</tbody></table></div>';
}
function analytics(){
 const totals={};db.orders.forEach(o=>{const m=(o.created||'').slice(0,7)||'Other';totals[m]=(totals[m]||0)+Number(o.amount||0);});
 const max=Math.max(1,...Object.values(totals));
 return heading('Analytics','Order spending by month.')+'<div class="stats">'+stat('Orders',db.orders.length,'cart')+stat('Quotes',db.quotes.length,'file')+stat('Suppliers',db.suppliers.length,'users')+stat('Requests',db.requests.length,'grid')+'</div><div class="card panel"><h2>Monthly order value</h2>'+(Object.keys(totals).length?'<div class="chart">'+Object.entries(totals).sort().map(([m,v])=>'<div class="col"><strong>'+money(v)+'</strong><i style="height:'+Math.max(5,v/max*100)+'px"></i>'+esc(m)+'</div>').join('')+'</div>':'<div class="empty">Create a purchase order to see spending.</div>')+'</div>';
}
function assistant(){
 return heading('ProcureAI Assistant','Summaries based on the current demo records.')+'<div class="card panel"><div class="chat">'+chat.map(m=>'<div class="bubble '+(m.role==='user'?'user':'')+'">'+esc(m.text)+'</div>').join('')+'</div><form id="chatForm" class="row"><input class="search" name="message" placeholder="Ask about quotes or spending" required style="flex:1"><button class="btn">Send</button></form></div>';
}
function render(){
 if(page==='home'){home();return;}
 if(!db){app.innerHTML='<div class="content">Loading workspace…</div>';return;}
 let inner=page==='dashboard'?dashboard():page==='compare'?heading('Compare quotations','Offers are ordered by landed cost. Review delivery times before awarding.')+'<div class="card panel">'+comparison()+'</div>':page==='analytics'?analytics():page==='assistant'?assistant():list(page);
 shell(inner);
}
function form(kind,id){
 const item=id?db[kind].find(x=>x.id===id):{};
 if(!item)return;
 const fields=schema[kind].map(([key,label,type])=>{
   const value=item[key]??'';
   if(Array.isArray(type)||['suppliers','requests','rfqs'].includes(type)){
     const options=Array.isArray(type)?type.map(v=>[v,v]):db[type].map(v=>[v.id,v.name]);
     return '<label class="field">'+label+'<select name="'+key+'" required><option value="">Select</option>'+options.map(([v,n])=>'<option value="'+esc(v)+'" '+(String(value)===String(v)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
   }
   return '<label class="field">'+label+'<input name="'+key+'" type="'+(type||'text')+'" value="'+esc(value)+'" '+(type==='number'?'min="0" step="any"':'')+' '+(key==='name'?'required':'')+'></label>';
 }).join('');
 overlay.innerHTML='<div class="modalBg"><section class="modal" role="dialog" aria-modal="true" aria-label="Record editor"><div class="between"><h2>'+(id?'Edit ':'Add ')+labels[kind]+'</h2><button class="iconbtn" data-action="close" aria-label="Close">✕</button></div><form id="recordForm" data-kind="'+kind+'" data-id="'+esc(id||'')+'">'+fields+'<div class="actions"><button type="button" class="btn ghost" data-action="close">Cancel</button><button class="btn">Save</button></div></form></section></div>';
 overlay.querySelector('input,select')?.focus();
}
function confirmAction(message,action,id,kind=''){
 overlay.innerHTML='<div class="modalBg"><section class="modal" role="dialog" aria-modal="true"><h2>Confirm action</h2><p class="sub">'+esc(message)+'</p><div class="actions"><button class="btn ghost" data-action="close">Cancel</button><button class="btn" data-confirm="'+action+'" data-id="'+esc(id)+'" data-kind="'+esc(kind)+'">Confirm</button></div></section></div>';
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 try{
   if(d.go){go(d.go);return;}
   if(d.action==='theme'){dark=!dark;localStorage.setItem('procure-theme',dark?'dark':'light');document.body.classList.toggle('dark',dark);return;}
   if(d.action==='menu'){const n=document.querySelector('#mobileNav');n.innerHTML='<a href="#platform">Platform</a><a href="#how">How it works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a>';n.classList.toggle('mobileLinks',n.hidden);n.hidden=!n.hidden;return;}
   if(d.action==='close'){overlay.innerHTML='';return;}
   if(d.create){form(d.create);return;}
   if(d.edit){form(d.edit,d.id);return;}
   if(d.delete){confirmAction('Delete this record from the shared workspace?','delete',d.id,d.delete);return;}
   if(d.award){confirmAction('Create a purchase order from this quotation?','award',d.award);return;}
   if(d.confirm){
     b.disabled=true;
     if(d.confirm==='delete')await api('/api/'+d.kind+'/'+d.id,'DELETE');
     else await api('/api/award','POST',{quoteId:d.id});
     await refresh();overlay.innerHTML='';render();toast(d.confirm==='delete'?'Record deleted':'Purchase order created');
   }
 }catch(err){b.disabled=false;toast(err.message);}
});
document.addEventListener('input',e=>{
 if(e.target.id==='search'){query=e.target.value;document.querySelector('#records').innerHTML=recordTable(page);}
});
document.addEventListener('submit',async e=>{
 const f=e.target;if(!['recordForm','chatForm'].includes(f.id))return;e.preventDefault();
 const values=Object.fromEntries(new FormData(f));
 try{
   if(f.id==='recordForm'){
     const kind=f.dataset.kind,id=f.dataset.id;
     schema[kind].forEach(([k,l,t])=>{if(t==='number'&&values[k]!=='')values[k]=Number(values[k]);});
     await api('/api/'+kind+(id?'/'+id:''),id?'PATCH':'POST',values);
     await refresh();overlay.innerHTML='';render();toast('Record saved');
   }else{
     const message=values.message.trim();if(!message)return;
     chat.push({role:'user',text:message});render();
     const result=await api('/api/assistant','POST',{message});
     chat.push({role:'bot',text:result.answer});render();
   }
 }catch(err){toast(err.message);}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')overlay.innerHTML='';});
route();
refresh().then(()=>{if(page!=='home')render();}).catch(e=>toast('Workspace unavailable: '+e.message));
