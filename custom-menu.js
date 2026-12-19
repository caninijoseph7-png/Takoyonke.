/* YONKE - Customize Sale Menu (shared by Shawarma, Takoyonke and Yonketato).
   Each app sets window.CM_BIZ = "ysh" | "tako" | "yto" before loading this file.
   - Items (name, description, selling price) are saved on the phone first, so it works offline.
   - When online they are shared through the custom_menu table (see custom_menu.sql).
   - Items appear in that business's Sales section only; default menu items and prices are never touched.
   - Editing a name or price keeps the old version for past sales, so history and totals never change. */
(function(){
var B=window.CM_BIZ;if(!B)return;
var LBL={ysh:"Yonke Shawarma",tako:"Takoyonke",yto:"Yonketato"}[B]||"this business";
var KEY="cm_"+B;
function $(i){return document.getElementById(i)}
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}}
function jset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function pe(n){return"\u20b1"+Number(n||0).toLocaleString("en-PH",{maximumFractionDigits:2})}
var st=jget(KEY,{items:{},dirty:{}});if(!st.items)st.items={};if(!st.dirty)st.dirty={};
function persist(){jset(KEY,st)}
function uid(){return(Math.random().toString(36)+"000000").replace("0.","").slice(0,6).replace(/[^a-z0-9]/g,"x").padEnd(6,"x")}
function rk(id,r){return"c"+id+"_"+r+"_"}               /* sale key of one version of one item */
function curRev(it){for(var i=0;i<it.revs.length;i++)if(it.revs[i].r===it.cur)return it.revs[i];return it.revs[it.revs.length-1]}
function active(){var o=[];Object.keys(st.items).forEach(function(id){var it=st.items[id];if(it&&!it.del&&it.revs&&it.revs.length)o.push(it)});
  o.sort(function(a,b){return(curRev(a).n||"").toLowerCase()<(curRev(b).n||"").toLowerCase()?-1:1});return o}

/* every version of every item, as sale entries */
function entries(){var E=[];Object.keys(st.items).sort().forEach(function(id){var it=st.items[id];if(!it||!it.revs)return;
  it.revs.forEach(function(r){E.push({id:id,k:rk(id,r.r),n:r.n,d:r.d||"",p:Number(r.p)||0,hide:!!it.del||r.r!==it.cur})})});return E}
var byId={},sig="",G=0;
function reindex(E){byId={};E.forEach(function(e){byId[e.k+"1"]=e})}

/* ---------- put the items into the app's own sales lists ---------- */
function plug(){
  var E=entries(),s=JSON.stringify(E.map(function(e){return[e.k,e.n,e.d,e.p,e.hide]}));
  reindex(E);if(s===sig&&sig!=="")return;sig=s;
  var i;
  if(B==="tako"){
    if(typeof EXTRAS==="undefined")return;
    for(i=EXTRAS.length-1;i>=0;i--)if(EXTRAS[i].cm)EXTRAS.splice(i,1);
    E.forEach(function(e){EXTRAS.push({k:e.k,n:e.n,desc:e.d,p:e.p,g:"c",cm:1,hide:e.hide})});
  }else{
    if(typeof ITEMS==="undefined")return;
    G=(typeof GROUPS!=="undefined"?GROUPS.length:3);
    for(i=ITEMS.length-1;i>=0;i--)if(ITEMS[i].cm)ITEMS.splice(i,1);
    E.forEach(function(e){var p={};p[1]=e.p;ITEMS.push({k:e.k,n:e.n,desc:e.d,p:p,g:G,cm:1,hide:e.hide})});
  }
  try{build();render()}catch(x){}
  dress();
}
function dress(){
  var E=entries(),any=false,first=null;
  E.forEach(function(e){var row=$("box"+e.k+"1");if(!row)return;
    if(e.hide){row.setAttribute("data-cm","old");return}
    any=true;if(!first)first=row;
    var sl=row.querySelector(".sl");
    if(sl&&!sl.querySelector(".cm-d")){var s=document.createElement("small");s.className="cm-d";s.textContent=e.d;var am=sl.querySelector(".amt");sl.insertBefore(s,am)}
    if(B==="tako"){var sp=sl&&sl.querySelector("span");if(sp)sp.textContent=pe(e.p)}});
  if(B==="tako"){
    var old=document.querySelector(".cm-h");if(old)old.remove();
    if(first){var h=document.createElement("div");h.className="xh cm-h";h.innerHTML="Custom menu<small>"+esc(LBL)+"</small>";first.parentNode.insertBefore(h,first)}
  }else{
    var seg=$("menuSeg"),b=$("cmChip");
    if(seg&&any&&!b){b=document.createElement("button");b.type="button";b.id="cmChip";b.setAttribute("data-g",G);b.innerHTML='Custom<span class="n" id="mn'+G+'"></span>';seg.appendChild(b)}
    if(b&&!any){b.remove();if(typeof curMenu!=="undefined"&&curMenu===G)try{setMenu(0)}catch(x){}}
    if(any)css2();
  }
  badge();
}
function css2(){var s=$("cmCss2");if(!s){s=document.createElement("style");s.id="cmCss2";document.head.appendChild(s)}
  s.textContent='#items[data-g="'+G+'"] .mg[data-g="'+G+'"]{display:block}'}
function badge(){
  if(B==="tako")return;var el=$("mn"+G);if(!el||typeof V!=="function")return;
  try{var v=V(),n=0;entries().forEach(function(e){if(!e.hide)n+=(v.order&&v.order[e.k+"1"])||0});el.textContent=n||""}catch(x){}
}
/* order log: name, description and price of the custom item */
var _lab=window.lab;
if(typeof _lab==="function")window.lab=function(id){var e=byId[id];if(e)return e.n+(e.d?" \u2013 "+e.d:"")+" ("+pe(e.p)+")";return _lab(id)};
var _build=window.build;
if(typeof _build==="function")window.build=function(){var r=_build.apply(this,arguments);try{dress()}catch(e){}return r};
var _render=window.render;
if(typeof _render==="function")window.render=function(){var r=_render.apply(this,arguments);badge();return r};
/* every saved day remembers the name, description and price of the custom items sold that day */
var _save=window.save;
if(typeof _save==="function")window.save=function(){try{stamp()}catch(e){}return _save.apply(this,arguments)};
function stamp(){
  if(typeof S==="undefined"||!S.days)return;
  var day=window.cur||(typeof today==="function"?today():""),d=S.days[day];if(!d)return;
  var used={};["sales","order"].forEach(function(f){Object.keys(d[f]||{}).forEach(function(id){if(byId[id]&&d[f][id])used[id]=1})});
  Object.keys(used).forEach(function(id){var e=byId[id],c=(d.cx=d.cx||{})[id];
    if(!c||c.n!==e.n||c.d!==e.d||c.p!==e.p)d.cx[id]={n:e.n,d:e.d,p:e.p}});
}

/* ---------- the manage screen ---------- */
var css=document.createElement("style");css.textContent=
".srow[data-cm=\"old\"]{display:none!important}.cm-d{display:block;font-size:12px;color:var(--muted);line-height:1.3;margin-top:1px}"+
".cm-card{margin-top:10px}.cm-card h3{margin:0 0 4px;font-size:15px}.cm-card p{margin:0 0 10px;font-size:13px;color:var(--muted)}"+
".cm-ov{position:fixed;inset:0;z-index:9800;background:var(--bg);color:var(--ink);overflow:auto;padding:max(14px,env(safe-area-inset-top)) 14px calc(30px + env(safe-area-inset-bottom));font-family:inherit}"+
".cm-in{max-width:520px;margin:0 auto;display:flex;flex-direction:column;gap:10px}"+
".cm-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.cm-top h2{margin:0;font-size:19px}.cm-top small{display:block;font-size:12px;color:var(--muted);font-weight:600}"+
".cm-x{height:40px;padding:0 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);font-weight:700;color:var(--ink)}"+
".cm-it{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px}"+
".cm-r{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.cm-r b{font-size:15px}.cm-r span{font-weight:800;color:var(--red);white-space:nowrap}"+
".cm-it small{color:var(--muted);font-size:13px;line-height:1.35;word-break:break-word}"+
".cm-b{display:flex;gap:8px}.cm-b button{flex:1;min-height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card2,var(--card));font-weight:700;font-size:13px;color:var(--ink)}"+
".cm-b button.w{background:var(--red);color:#fff;border-color:var(--red)}"+
".cm-add{min-height:50px;border:0;border-radius:16px;background:var(--grad,var(--red));color:#fff;font-weight:800;font-size:15px}"+
".cm-f{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:8px}"+
".cm-f label{font-size:12px;font-weight:700;color:var(--muted);letter-spacing:.04em;text-transform:uppercase}"+
".cm-f input,.cm-f textarea{width:100%;box-sizing:border-box;border:1.5px solid var(--line);border-radius:14px;background:var(--card2,var(--card));color:var(--ink);padding:12px 14px;font-size:16px;font-family:inherit}"+
".cm-f textarea{min-height:70px;resize:vertical}.cm-f input:focus,.cm-f textarea:focus{outline:0;border-color:var(--red)}"+
".cm-m{min-height:18px;font-size:13px;font-weight:600;color:var(--red);margin:0}.cm-s{font-size:12px;color:var(--muted);text-align:center;margin:4px 0 0}.cm-e{text-align:center;color:var(--muted);font-size:14px;padding:18px 6px}";
document.head.appendChild(css);

var ov=null,editing=null,note="";
function status(){
  if(!navigator.onLine)return"Offline \u00b7 saved on this phone, shared when you are online.";
  if(note==="setup")return"Saved on this phone. Ask the owner to run custom_menu.sql in Supabase to share it with other phones.";
  if(Object.keys(st.dirty).length)return"Saved on this phone \u00b7 sharing\u2026";
  return"Saved and shared.";
}
function draw(){
  if(!ov)return;var L=active(),h='<div class="cm-in"><div class="cm-top"><div><h2>Customize sale menu</h2><small>'+esc(LBL)+'</small></div><button type="button" class="cm-x" data-x="1">Close</button></div>';
  if(editing!==null){
    var it=editing&&st.items[editing],c=it?curRev(it):{n:"",d:"",p:""};
    h+='<div class="cm-f"><label for="cmN">Item name</label><input id="cmN" maxlength="40" autocomplete="off" value="'+esc(c.n)+'" placeholder="e.g. Cheese Burger">'+
      '<label for="cmD">Description</label><textarea id="cmD" maxlength="120" placeholder="e.g. Beef patty, cheese, lettuce">'+esc(c.d)+'</textarea>'+
      '<label for="cmP">Selling price (\u20b1)</label><input id="cmP" type="number" inputmode="decimal" min="0" step="0.01" value="'+esc(c.p)+'" placeholder="0.00">'+
      '<p class="cm-m" id="cmM"></p><div class="cm-b"><button type="button" data-x2="1">Cancel</button><button type="button" class="w" data-sv="1">'+(it?"Save changes":"Add to sales menu")+'</button></div></div>';
  }else{
    h+='<button type="button" class="cm-add" data-add="1">+ Add item</button>';
    h+=L.length?L.map(function(it){var c=curRev(it);return'<div class="cm-it"><div class="cm-r"><b>'+esc(c.n)+'</b><span>'+pe(c.p)+'</span></div>'+(c.d?'<small>'+esc(c.d)+'</small>':'')+
      '<div class="cm-b"><button type="button" data-ed="'+it.id+'">Edit</button><button type="button" data-dl="'+it.id+'">Delete</button></div></div>'}).join(""):
      '<div class="cm-e">No custom items yet.<br>Items you add here appear in the Sales section right away.</div>';
    h+='<p class="cm-s">'+esc(status())+'</p>';
  }
  ov.innerHTML=h+'</div>';
}
function msg(t){var m=$("cmM");if(m)m.textContent=t||""}
function openMenu(){
  if(ov){ov.remove();ov=null}
  ov=document.createElement("div");ov.className="cm-ov";document.body.appendChild(ov);editing=null;draw();
  ov.addEventListener("click",function(e){
    var t=e.target.closest("button");if(!t)return;
    if(t.dataset.x){closeMenu();return}
    if(t.dataset.add){editing=false;draw();return}
    if(t.dataset.ed){editing=t.dataset.ed;draw();return}
    if(t.dataset.x2){editing=null;draw();return}
    if(t.dataset.dl){
      if(!t.dataset.armed){t.dataset.armed=1;t.textContent="Tap again to delete";t.classList.add("w");setTimeout(function(){if(t.isConnected){delete t.dataset.armed;t.textContent="Delete";t.classList.remove("w")}},3000);return}
      var it=st.items[t.dataset.dl];if(it){it.del=1;it.u=Date.now();st.dirty[it.id]=1;persist();plug();draw();sync()}return}
    if(t.dataset.sv)saveForm();
  });
  sync();
}
function closeMenu(){if(ov){ov.remove();ov=null}editing=null}
function saveForm(){
  var n=$("cmN").value.trim().replace(/\s+/g," "),d=$("cmD").value.trim().replace(/\s+/g," "),ps=$("cmP").value.trim(),p=Math.round(parseFloat(ps)*100)/100;
  if(!n){msg("Enter the item name.");return}
  if(!d){msg("Enter a short description.");return}
  if(!ps||isNaN(p)||p<=0){msg("Enter a selling price above 0.");return}
  if(p>100000){msg("That price looks too high.");return}
  var dup=active().some(function(it){return it.id!==editing&&(curRev(it).n||"").toLowerCase()===n.toLowerCase()});
  if(dup){msg("An item with that name already exists.");return}
  var now=Date.now(),it;
  if(editing){
    it=st.items[editing];var c=curRev(it);
    if(c.n===n&&c.d===d&&Number(c.p)===p){editing=null;draw();return}
    if(c.n!==n||Number(c.p)!==p){var r=0;it.revs.forEach(function(x){if(x.r>r)r=x.r});it.revs.push({r:r+1,n:n,d:d,p:p});it.cur=r+1}   /* new version: past sales keep their old name and price */
    else c.d=d;
    it.u=now;
  }else{
    var id=uid();while(st.items[id])id=uid();
    it=st.items[id]={id:id,u:now,del:0,cur:1,revs:[{r:1,n:n,d:d,p:p}]};
  }
  st.dirty[it.id]=1;persist();editing=null;plug();draw();sync();
  try{if(typeof snack==="function")snack("Saved to the "+LBL+" sales menu",true)}catch(x){}
}

/* ---------- share between phones ---------- */
var busy=false;
async function sync(){
  if(busy||!navigator.onLine)return;var sb=window.YONKE_SB,rd=window.YONKE_READY;if(!sb||!rd)return;
  busy=true;
  try{
    if(!(await rd())){busy=false;return}
    var ids=Object.keys(st.dirty),i,r;
    for(i=0;i<ids.length;i++){var it=st.items[ids[i]];if(!it){delete st.dirty[ids[i]];continue}
      r=await sb.rpc("cm_save",{b:B,i:it.id,d:it});
      if(r.error){note=/cm_save|schema cache|does not exist|could not find/i.test(r.error.message||"")?"setup":"err";break}
      delete st.dirty[ids[i]];note=""}
    r=await sb.from("custom_menu").select("id,data").eq("biz",B);
    if(r.error){if(/custom_menu|schema cache|does not exist/i.test(r.error.message||""))note="setup"}
    else{(r.data||[]).forEach(function(row){var a=row.data,l=st.items[row.id];
      if(!a||!a.revs||!a.revs.length)return;
      if(!l||(a.u||0)>(l.u||0)){if(!(l&&st.dirty[row.id])){st.items[row.id]=a}}});
      if(!Object.keys(st.dirty).length&&note!=="setup")note=""}
    persist();plug();draw();
  }catch(e){}
  busy=false;
}
window.addEventListener("online",function(){setTimeout(sync,800);draw()});
window.addEventListener("offline",draw);
document.addEventListener("visibilitychange",function(){if(!document.hidden)sync()});
setInterval(sync,30000);

/* ---------- entry points ---------- */
function card(){
  var p=$("p-s");if(!p||$("cmCard"))return;
  var c=document.createElement("div");c.className="card cm-card";c.id="cmCard";
  c.innerHTML='<h3>Custom sale menu</h3><p>Add your own items with a name, description and price. They appear in this Sales section.</p><button type="button" class="btn full" id="cmOpen">Customize sale menu</button>';
  p.appendChild(c);$("cmOpen").onclick=openMenu;
}
window.CM={open:openMenu,biz:B,sync:sync};
function boot(){card();plug();setTimeout(sync,1500)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
