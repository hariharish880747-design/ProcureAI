import http from 'node:http';
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.DATA_DIR || path.join(root, 'data');
const file = path.join(dataDir, 'workspace.json');
const date = () => new Date().toISOString();
const seed = () => ({
  suppliers: [
    {id:'s1',name:'Bharat Fasteners',category:'Fasteners',location:'Bengaluru',rating:4.8,lead:4,certification:'ISO 9001'},
    {id:'s2',name:'Nordbolt GmbH',category:'Fasteners',location:'Pune',rating:4.5,lead:9,certification:'ISO 9001'},
    {id:'s3',name:'Precision Works Co.',category:'Machining',location:'Chennai',rating:4.2,lead:12,certification:'ISO 14001'}
  ],
  requests:[{id:'r1',name:'M8 hex bolts',quantity:1000,budget:60000,department:'Manufacturing',status:'Approved',created:date()}],
  rfqs:[{id:'q1',name:'M8 hex bolts RFQ',requestId:'r1',deadline:new Date(Date.now()+604800000).toISOString().slice(0,10),status:'Open',created:date()}],
  quotes:[
    {id:'c1',name:'Bharat Fasteners offer',supplierId:'s1',rfqId:'q1',unitPrice:41.2,quantity:1000,freight:1200,tax:18,lead:4,status:'Submitted'},
    {id:'c2',name:'Nordbolt offer',supplierId:'s2',rfqId:'q1',unitPrice:44.6,quantity:1000,freight:2200,tax:18,lead:9,status:'Submitted'},
    {id:'c3',name:'Precision Works offer',supplierId:'s3',rfqId:'q1',unitPrice:38.9,quantity:1000,freight:18400,tax:18,lead:12,status:'Submitted'}
  ],
  orders:[], approvals:[], activities:[{id:'a1',name:'Demo workspace created',created:date()}]
});
let db;
try { db = JSON.parse(await readFile(file,'utf8')); }
catch { db = seed(); }
await mkdir(dataDir,{recursive:true});
let saves = Promise.resolve();
function save(){
  const snapshot = JSON.stringify(db,null,2);
  saves = saves.then(async()=>{await writeFile(file+'.tmp',snapshot);await rename(file+'.tmp',file);});
  return saves;
}
await save();
const collections = new Set(['suppliers','requests','rfqs','quotes','orders','approvals']);
function log(name){db.activities.unshift({id:randomUUID(),name,created:date()});db.activities=db.activities.slice(0,100);}
function total(q){return Number(q.unitPrice)*Number(q.quantity)*(1+Number(q.tax||0)/100)+Number(q.freight||0);}
function validate(kind, item){
  if(typeof item.name!=='string'||!item.name.trim()) return 'A name is required.';
  for(const k of ['quantity','budget','unitPrice','freight','tax','lead','rating']){
    if(item[k]!==undefined && item[k]!=='' && (!Number.isFinite(Number(item[k]))||Number(item[k])<0)) return 'Numbers must be nonnegative.';
  }
  if(kind==='quotes' && (!db.suppliers.some(s=>s.id===item.supplierId)||!db.rfqs.some(r=>r.id===item.rfqId))) return 'Select a supplier and RFQ.';
  if(kind==='rfqs' && !db.requests.some(r=>r.id===item.requestId)) return 'Select a purchase request.';
  return null;
}
async function body(req){
  let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>1000000) throw Error('Request too large');}
  return raw?JSON.parse(raw):{};
}
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data));}
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/health') return json(res,200,{ok:true});
    if(url.pathname==='/api/workspace'&&req.method==='GET') return json(res,200,db);
    if(url.pathname==='/api/assistant'&&req.method==='POST'){
      const {message=''}=await body(req);const q=String(message).toLowerCase();
      let answer='I can summarize your suppliers, requests, RFQs, quotes and orders. Ask about the best quote or current spending.';
      if(/best|compar|cheap|recommend/.test(q)){
        const ranked=[...db.quotes].sort((a,b)=>total(a)-total(b));
        const best=ranked[0];if(best) answer='Lowest landed cost in the workspace is '+best.name+' at ₹'+total(best).toLocaleString('en-IN',{maximumFractionDigits:2})+'. Compare lead time and certification before awarding.';
      }else if(/spend|order|budget/.test(q)) answer='There are '+db.orders.length+' purchase orders, totaling ₹'+db.orders.reduce((s,o)=>s+Number(o.amount||0),0).toLocaleString('en-IN')+'.';
      else if(/supplier/.test(q)) answer='Your supplier directory contains '+db.suppliers.length+' suppliers: '+db.suppliers.map(s=>s.name).join(', ')+'.';
      else if(/rfq|request/.test(q)) answer='There are '+db.requests.length+' purchase requests and '+db.rfqs.length+' RFQs in this workspace.';
      return json(res,200,{answer});
    }
    if(url.pathname==='/api/award'&&req.method==='POST'){
      const {quoteId}=await body(req);const q=db.quotes.find(x=>x.id===quoteId);
      if(!q) return json(res,404,{error:'Quote not found'});
      if(db.orders.some(o=>o.quoteId===q.id)) return json(res,400,{error:'An order already exists for this quote.'});
      const o={id:randomUUID(),name:'PO-'+String(db.orders.length+1).padStart(4,'0'),quoteId:q.id,supplierId:q.supplierId,amount:total(q),status:'Pending approval',created:date()};
      db.orders.unshift(o);db.approvals.unshift({id:randomUUID(),name:o.name,orderId:o.id,status:'Pending',created:date()});log('Created '+o.name);await save();return json(res,201,o);
    }
    const parts=url.pathname.split('/').filter(Boolean);
    if(parts[0]==='api'&&collections.has(parts[1])){
      const kind=parts[1],id=parts[2];
      if(req.method==='POST'&&!id){
        const input=await body(req);const err=validate(kind,input);if(err)return json(res,400,{error:err});
        const item={...input,id:randomUUID(),created:date()};db[kind].unshift(item);log('Created '+item.name);await save();return json(res,201,item);
      }
      const item=db[kind].find(x=>x.id===id);if(!item)return json(res,404,{error:'Record not found'});
      if(req.method==='PATCH'){
        const updated={...item,...await body(req),id:item.id,created:item.created};const err=validate(kind,updated);if(err)return json(res,400,{error:err});
        Object.assign(item,updated);
        if(kind==='approvals'&&item.status==='Approved'){const order=db.orders.find(o=>o.id===item.orderId);if(order)order.status='Approved';}
        log('Updated '+item.name);await save();return json(res,200,item);
      }
      if(req.method==='DELETE'){
        db[kind]=db[kind].filter(x=>x.id!==id);log('Removed '+item.name);await save();return json(res,200,{ok:true});
      }
    }
    if(req.method!=='GET')return json(res,404,{error:'Not found'});
    const assets={'/':'index.html','/app.js':'app.js','/style.css':'style.css'};
    const target=assets[url.pathname];if(!target)return json(res,404,{error:'Not found'});
    const content=await readFile(path.join(root,'public',target));
    const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
    res.writeHead(200,{'Content-Type':mime[path.extname(target)]});res.end(content);
  }catch(e){json(res,400,{error:e.message||'Unable to process request'});}
});
server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('ProcureAI listening on '+(process.env.PORT||3000)));
