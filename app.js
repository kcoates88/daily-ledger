(() => {
"use strict";
const DB="daily-ledger-db", STORE="state";
const defaults={expenses:[],weights:[],monthlyBudget:0,categories:["Housing","Groceries","Dining","Transportation","Utilities","Shopping","Entertainment","Health","Travel","Subscriptions","Other"],categoryBudgets:{}};
let state={...defaults};
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(Number(n)||0);
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const monthKey=d=>String(d||"").slice(0,7);
const niceDate=d=>d?new Date(d+"T12:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"}):"";
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function load(){try{const db=await openDB();state=await new Promise((res,rej)=>{const r=db.transaction(STORE).objectStore(STORE).get("main");r.onsuccess=()=>res(r.result||{...defaults});r.onerror=()=>rej(r.error)});db.close()}catch(e){console.error(e);alert("This browser could not open local storage. Please use a current version of Safari or Chrome.")} state={...defaults,...state};state.categories=Array.isArray(state.categories)&&state.categories.length?state.categories:defaults.categories;render()}
async function save(){const db=await openDB();await new Promise((res,rej)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(state,"main");tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});db.close();render()}
function showPage(id){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===id));document.querySelectorAll(".tabs button").forEach(b=>b.classList.toggle("active",b.dataset.page===id));if(id==="budget")renderBudgets();if(id==="settings")$("categoryEditor").value=state.categories.join(", ")}
document.querySelectorAll(".tabs button").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
function monthExpenses(){const m=today().slice(0,7);return state.expenses.filter(x=>monthKey(x.date)===m)}
function render(){
 const me=monthExpenses(),spent=me.reduce((s,x)=>s+x.amount,0),budget=Number(state.monthlyBudget)||0,remain=budget-spent;
 $("homeSpent").textContent=money(spent);$("homeBudget").textContent=budget?`of ${money(budget)} monthly budget`:"Set a monthly budget";
 $("homeRemaining").textContent=budget?money(remain):"—";$("budgetPct").textContent=budget?`${Math.round(spent/budget*100)}% used`:"No budget";
 $("homeProgress").style.width=budget?`${Math.max(0,Math.min(100,spent/budget*100))}%`:"0%";
 const weights=[...state.weights].sort((a,b)=>a.date.localeCompare(b.date)),last=weights.at(-1);
 $("homeWeight").textContent=last?`${last.weight.toFixed(1)} lb`:"—";$("homeWeightDate").textContent=last?niceDate(last.date):"Add today's weigh-in";
 $("latestWeight").textContent=last?`${last.weight.toFixed(1)} lb`:"—";$("latestWeightDate").textContent=last?niceDate(last.date):"No entries yet";
 $("weightChange").textContent=weights.length>1?`${(last.weight-weights[0].weight)>0?"+":""}${(last.weight-weights[0].weight).toFixed(1)} lb`:"—";
 $("expenseDate").value ||= today();$("weightDate").value ||= today();
 fillCategories();renderSpending();renderWeight();renderRecent();
 $("monthlyBudget").value=state.monthlyBudget||"";
}
function fillCategories(){const s=$("expenseCategory"),v=s.value;s.innerHTML=state.categories.map(c=>`<option>${escapeHtml(c)}</option>`).join("");if(state.categories.includes(v))s.value=v}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderRecent(){const all=[...state.expenses.map(x=>({...x,type:"expense"})),...state.weights.map(x=>({...x,type:"weight"}))].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);$("recentList").innerHTML=all.length?all.map(x=>`<div class="list-item"><div><div class="item-title">${x.type==="expense"?escapeHtml(x.note||x.category):"Weight check-in"}</div><div class="item-meta">${niceDate(x.date)} · ${x.type==="expense"?escapeHtml(x.category):"Body weight"}</div></div><div class="amount">${x.type==="expense"?"−"+money(x.amount):x.weight.toFixed(1)+" lb"}</div></div>`).join(""):'<div class="empty">Your latest entries will appear here.</div>'}
function renderSpending(){const me=monthExpenses(),total=me.reduce((s,x)=>s+x.amount,0);$("spendTotal").textContent=money(total);$("expenseCount").textContent=`${me.length} ${me.length===1?"entry":"entries"}`;
 const groups={};me.forEach(x=>groups[x.category]=(groups[x.category]||0)+x.amount);
 $("categoryBreakdown").innerHTML=Object.entries(groups).sort((a,b)=>b[1]-a[1]).map(([c,v])=>`<div style="margin-top:13px"><div class="row"><span>${escapeHtml(c)}</span><b>${money(v)}</b></div><div class="progress"><i style="width:${total?Math.min(100,v/total*100):0}%"></i></div></div>`).join("");
 const all=[...state.expenses].sort((a,b)=>b.date.localeCompare(a.date));$("expenseList").innerHTML=all.length?all.slice(0,60).map(x=>`<div class="list-item"><div style="min-width:0"><div class="item-title">${escapeHtml(x.note||x.category)}</div><div class="item-meta">${niceDate(x.date)} · ${escapeHtml(x.category)} · ${escapeHtml(x.payment)}</div></div><div style="text-align:right"><div class="amount">${money(x.amount)}</div><button class="danger" data-del-exp="${x.id}" style="margin-top:5px">Delete</button></div></div>`).join(""):'<div class="empty">No expenses yet.</div>';
 document.querySelectorAll("[data-del-exp]").forEach(b=>b.onclick=async()=>{if(confirm("Delete this expense?")){state.expenses=state.expenses.filter(x=>x.id!==b.dataset.delExp);await save()}});
}
function renderBudgets(){const box=$("categoryBudgets");box.innerHTML=state.categories.map((c,i)=>`<label style="margin:10px 0">${escapeHtml(c)} monthly limit ($)<input type="number" min="0" step="1" data-cat-budget="${i}" value="${state.categoryBudgets[c]||""}" placeholder="No limit"></label>`).join("")+`<button class="secondary" id="saveCatBudgets" style="width:100%">Save category limits</button>`;$("saveCatBudgets").onclick=async()=>{const obj={};document.querySelectorAll("[data-cat-budget]").forEach(inp=>{const n=Number(inp.value);if(inp.value!==""&&n>=0)obj[state.categories[Number(inp.dataset.catBudget)]]=n});state.categoryBudgets=obj;await save();renderBudgets()}}
function renderWeight(){const w=[...state.weights].sort((a,b)=>b.date.localeCompare(a.date));$("weightList").innerHTML=w.length?w.slice(0,100).map(x=>`<div class="list-item"><div><div class="item-title">${x.weight.toFixed(1)} lb</div><div class="item-meta">${niceDate(x.date)}</div></div><button class="danger" data-del-weight="${x.date}">Delete</button></div>`).join(""):'<div class="empty">No weigh-ins yet.</div>';
 document.querySelectorAll("[data-del-weight]").forEach(b=>b.onclick=async()=>{if(confirm("Delete this weigh-in?")){state.weights=state.weights.filter(x=>x.date!==b.dataset.delWeight);await save()}});
 drawChart(w.slice().reverse())}
function drawChart(data){const c=$("weightChart"),ctx=c.getContext("2d"),dpr=window.devicePixelRatio||1,w=c.clientWidth,h=170;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);if(!data.length){$("weightRange").textContent="Add weigh-ins to see your trend.";return}
 const vals=data.map(x=>x.weight),min=Math.min(...vals)-1,max=Math.max(...vals)+1,lo=min===max?min-1:min,hi=max===min?max+1:max,pad=24;
 ctx.strokeStyle="#e4e8e1";ctx.lineWidth=1;for(let i=0;i<4;i++){let y=pad+i*(h-2*pad)/3;ctx.beginPath();ctx.moveTo(8,y);ctx.lineTo(w-8,y);ctx.stroke()}
 const pts=data.map((x,i)=>({x:data.length===1?w/2:pad+i*(w-2*pad)/(data.length-1),y:h-pad-(x.weight-lo)/(hi-lo)*(h-2*pad)}));
 ctx.strokeStyle="#286344";ctx.lineWidth=2.5;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.fillStyle="#286344";pts.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,3.5,0,Math.PI*2);ctx.fill()});
 $("weightRange").textContent=`${data.length} weigh-ins · ${data[0].weight.toFixed(1)} lb to ${data.at(-1).weight.toFixed(1)} lb · ${niceDate(data[0].date)} – ${niceDate(data.at(-1).date)}`}
$("expenseForm").addEventListener("submit",async e=>{e.preventDefault();const amount=Number($("expenseAmount").value),date=$("expenseDate").value;if(!Number.isFinite(amount)||amount<=0||!date)return alert("Enter a valid amount and date.");state.expenses.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),amount,date,category:$("expenseCategory").value,payment:$("expensePayment").value,note:$("expenseNote").value.trim()});e.target.reset();$("expenseDate").value=today();await save()});
$("budgetForm").addEventListener("submit",async e=>{e.preventDefault();const n=Number($("monthlyBudget").value);if(!Number.isFinite(n)||n<0)return alert("Enter a valid budget.");state.monthlyBudget=n;await save();alert("Monthly budget saved.")});
$("weightForm").addEventListener("submit",async e=>{e.preventDefault();const weight=Number($("weightValue").value),date=$("weightDate").value;if(!Number.isFinite(weight)||weight<=0||weight>1000||!date)return alert("Enter a valid weight and date.");const i=state.weights.findIndex(x=>x.date===date);const item={weight,date};if(i>=0)state.weights[i]=item;else state.weights.push(item);$("weightValue").value="";$("weightDate").value=today();await save()});
$("saveCategories").onclick=async()=>{const cats=[...new Set($("categoryEditor").value.split(",").map(x=>x.trim()).filter(Boolean))];if(!cats.length)return alert("Keep at least one category.");state.categories=cats;await save();alert("Categories saved.")};
function download(name,content,type){const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("exportBtn").onclick=()=>download("daily-ledger-backup-"+today()+".json",JSON.stringify(state,null,2),"application/json");
$("csvBtn").onclick=()=>{const rows=[["Date","Amount","Category","Payment","Description"],...state.expenses.map(x=>[x.date,x.amount,x.category,x.payment,x.note])];const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");download("expenses.csv",csv,"text/csv")};
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.expenses)||!Array.isArray(data.weights))throw Error();if(confirm("Restore this backup? It will replace the data currently in this app.")){state={...defaults,...data};await save();alert("Backup restored.")}}catch(err){alert("That file doesn't look like a valid Daily Ledger backup.")}e.target.value=""};
$("clearBtn").onclick=async()=>{if(confirm("This permanently deletes all expenses, budgets and weigh-ins on this device. Continue?")&&confirm("Are you absolutely sure?")){state={...defaults,categories:[...defaults.categories]};await save();alert("Your local data has been cleared.")}};
window.addEventListener("resize",()=>{if($("weight").classList.contains("active"))renderWeight()});
load();
})();
if ("serviceWorker" in navigator && (location.protocol==="https:" || location.hostname==="localhost")) { window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(console.error)); }
