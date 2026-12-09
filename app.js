/* Takeshi Hub — vanilla SPA. Edite só o CFG. */
const CFG={group:"https://chat.whatsapp.com/COLE-SEU-LINK-AQUI",data:"api/members.json",poll:30000};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const url=u=>{u=String(u||"").trim();return /^(https?:|mailto:|tel:)/i.test(u)?u:/^[\w-]+(\.[\w-]+)+/.test(u)?"https://"+u:"#"};
const img=u=>/^(https?:\/\/|uploads\/|data:image\/)/i.test(u||"")?u:"";
const slug=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const ini=n=>String(n||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();
const THEMES={red:["Red Eyes","#ff1e1e"],vinho:["Vinho","#ffd9a0"],glass:["Glass","#e8ecf2"],noir:["Noir","#c1121f"],neon:["Neon","#9d7bff"],paper:["Papel","#d61f2c"],ouro:["Ouro","#d4af37"]},LAYS=["banner","bento","poster","terminal","story"],FXS=["eyes","stars","rain","none"];
let members=[],demo=[],sig="",filter={q:"",tag:"",sort:"new"};
const store={get(){try{return JSON.parse(localStorage.getItem("th")||"{}")}catch{return{}}},set(v){try{localStorage.setItem("th",JSON.stringify(v))}catch{}}};
let prefs={theme:"red",accent:"",layout:"",fx:"",grain:true,eyes:true,...store.get()};
const root=document.documentElement;

function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),3500)}
function apply(themeOverride,acOver){
  const th=THEMES[themeOverride||prefs.theme]?themeOverride||prefs.theme:"red";
  root.dataset.theme=th;root.dataset.grain=prefs.grain?"on":"off";
  const ac=prefs.accent||acOver||"";
  ["--ac","--on"].forEach(p=>root.style.removeProperty(p));
  if(ac){const n=parseInt(ac.slice(1),16),l=((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000;root.style.setProperty("--ac",ac);root.style.setProperty("--on",l>150?"#111":"#fff")}
  $("#acc").value=ac||THEMES[th][1];
  $$("#sw button").forEach(b=>b.classList.toggle("on",b.dataset.t===prefs.theme));
  $$("#lay button").forEach(b=>b.classList.toggle("on",b.dataset.l===prefs.layout));$$("#fxs button").forEach(b=>b.classList.toggle("on",b.dataset.f===prefs.fx));
  $("#gr").checked=prefs.grain;$("#ey").checked=prefs.eyes;
}
const save=()=>{store.set(prefs);route(true)};

/* ---------- olhos que seguem ---------- */
function eyes(){
  const box=$("#eyes");box.innerHTML=Array.from({length:21},(_,i)=>`<div class="eye" style="--d:${(i*.37%5).toFixed(2)}s"><i></i></div>`).join("");
  let mx=innerWidth/2,my=innerHeight/2,raf=0;
  const look=()=>{raf=0;if(!prefs.eyes)return;$$(".eye:not(.big)").forEach(e=>{const r=e.getBoundingClientRect(),dx=mx-(r.left+r.width/2),dy=my-(r.top+r.height/2),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/160);e.style.setProperty("--x",dx/d*9*k);e.style.setProperty("--y",dy/d*4*k)})};
  const mv=(x,y)=>{mx=x;my=y;raf||(raf=requestAnimationFrame(look))};
  addEventListener("pointermove",e=>mv(e.clientX,e.clientY),{passive:true});
  setInterval(()=>{if(matchMedia("(pointer:coarse)").matches)mv(Math.random()*innerWidth,Math.random()*innerHeight)},2200);
}
function bigEye(){const e=$("#load .eye");addEventListener("pointermove",ev=>{const r=e.getBoundingClientRect(),dx=ev.clientX-r.x-65,dy=ev.clientY-r.y-35,d=Math.hypot(dx,dy)||1;e.style.setProperty("--x",dx/d*22);e.style.setProperty("--y",dy/d*10)},{once:false})}

/* ---------- dados ---------- */
async function load(first){
  try{
    const r=await fetch(`${CFG.data}?t=${Date.now()}`,{cache:"no-store"});if(!r.ok)throw 0;
    const j=await r.json(),list=(Array.isArray(j)?j:j.members||[]).filter(m=>m&&m.name).map(m=>({...m,id:m.id||slug(m.name)}));
    const s=JSON.stringify(list);if(s===sig)return;
    if(!first){const old=new Set(members.map(m=>m.id)),nw=list.filter(m=>!old.has(m.id));if(nw.length)toast(`Novo portfólio: ${nw[0].name}`);else toast("Portfólios atualizados")}
    sig=s;members=list;route(true)
  }catch{if(first){$("#grid").innerHTML=`<div class="empty">Não consegui ler <code>${CFG.data}</code>. Abra o site por um servidor (Netlify, GitHub Pages ou <code>npx serve</code>), não direto do arquivo.</div>`}}
}
const all=()=>[...demo,...members];
const sortNew=(a,b)=>(Date.parse(b.updatedAt||0)||0)-(Date.parse(a.updatedAt||0)||0),sortFn=(a,b)=>filter.sort==="az"?a.name.localeCompare(b.name):sortNew(a,b);
const ago=t=>{const x=(Date.now()-Date.parse(t))/1e3;return x<60?"agora":x<3600?`há ${x/60|0} min`:x<86400?`há ${x/3600|0} h`:`há ${x/86400|0} d`};

/* ---------- home ---------- */
const card=m=>`<a class="mc" href="#/m/${esc(m.id)}" data-id="${esc(m.id)}">
<div class="ph">${img(m.photo)?`<img loading="lazy" src="${esc(img(m.photo))}" alt="Foto de ${esc(m.name)}">`:esc(ini(m.name))}
${m.status?`<span class="dot ${esc(m.status)}">${m.status==="online"?"online":esc(m.status)}</span>`:""}</div>
<div class="mb"><h3>${esc(m.name)}</h3><div class="role">${esc(m.role||"Membro")}</div><p>${esc(m.bio||"")}</p>
<div class="tags">${(m.tags||[]).slice(0,4).map(t=>`<span>${esc(t)}</span>`).join("")}</div></div></a>`;
function grid(){
  const L=all().sort(sortFn),tags=[...new Set(L.flatMap(m=>m.tags||[]))].slice(0,12);
  $("#chips").innerHTML=["",...tags].map(t=>`<button class="${filter.tag===t?"on":""}" data-t="${esc(t)}">${t?esc(t):"Todos"}</button>`).join("");
  const q=filter.q.toLowerCase(),F=L.filter(m=>(!filter.tag||(m.tags||[]).includes(filter.tag))&&(!q||[m.name,m.role,m.bio,...(m.tags||[])].join(" ").toLowerCase().includes(q)));
  $("#grid").innerHTML=F.length?F.map(card).join(""):`<div class="empty">Ninguém por aqui ainda. Use <code>/portfolio Seu Nome</code> no grupo.</div>`;
  $$(".mc").forEach((c,i)=>{c.style.animationDelay=i*.05+"s";c.onpointermove=e=>{if(e.pointerType!=="mouse")return;const r=c.getBoundingClientRect();c.style.setProperty("--ry",((e.clientX-r.left)/r.width-.5)*8+"deg");c.style.setProperty("--rx",-((e.clientY-r.top)/r.height-.5)*8+"deg")};c.onpointerleave=()=>{c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")}});
  const fd=members.filter(m=>m.updatedAt).sort(sortNew).slice(0,4);$("#feed").innerHTML=fd.map(m=>`<a href="#/m/${esc(m.id)}">${esc(m.name)} atualizou o portfólio · ${ago(m.updatedAt)}</a>`).join("");$("#nMem").textContent=members.length;$("#nOn").textContent=L.filter(m=>m.status==="online").length;
}
$("#chips").onclick=e=>{const b=e.target.closest("button");if(b){filter.tag=b.dataset.t;grid()}};
$("#q").oninput=e=>{filter.q=e.target.value;grid()};

/* ---------- perfil ---------- */
const links=m=>(m.links||[]).length?`<div class="links">${m.links.map(l=>typeof l==="string"?{label:l,url:l}:l).map(l=>`<a href="${esc(url(l.url))}" target="_blank" rel="noopener">${esc(l.label||l.url)}</a>`).join("")}</div>`:"";
const tagsH=m=>(m.tags||[]).length?`<div class="tags">${m.tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`:"";
const kv=m=>{const e=Object.entries(m.fields||{});return e.length?`<dl class="kv">${e.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`:""};
const avatar=m=>`<div class="av">${img(m.photo)?`<img src="${esc(img(m.photo))}" alt="Foto de ${esc(m.name)}">`:esc(ini(m.name))}</div>`;
function norm(t,x){
  if(x&&typeof x==="object")return x;
  const s=String(x),a=s.split("::").map(v=>v.trim());
  if(t==="projects")return{title:a[0],desc:a[1],url:a[2]};
  if(t==="timeline")return{when:a[0],title:a[1],desc:a[2]};
  if(t==="faq")return{q:a[0],a:a[1]};
  if(t==="favorites"||t==="facts"){const i=s.indexOf(":");return i>0?{k:s.slice(0,i).trim(),v:s.slice(i+1).trim()}:{k:"",v:s}}
  return s;
}
const txt=t=>esc(t).split(/\n\n+/).map(p=>`<p>${p.replace(/\n/g,"<br>")}</p>`).join("");
function sec(s){
  const t=s.type||"text",it=(s.items||[]).map(x=>norm(t,x)),h=s.title?`<h3>${esc(s.title)}</h3>`:"",kp=x=>[x.k??x.label??"",x.v??x.value??""];let b="",w="";
  switch(t){
    case"list":b=`<ul>${it.map(x=>`<li>${esc(x.title||x.label||x)}</li>`).join("")}</ul>`;break;
    case"hobbies":b=`<div class="tags hob">${it.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`;break;
    case"skills":b=`<div class="sk">${it.map(x=>{let n,v;if(typeof x==="string"){[n,v]=x.split(":")}else{n=x.name||x.n;v=x.value??x.v}v=Math.max(0,Math.min(100,+v||70));return`<div><span>${esc(n)}<small>${v}%</small></span><i><b style="--v:${v}%"></b></i></div>`}).join("")}</div>`;break;
    case"projects":b=`<div class="pj">${it.map(x=>{const inner=`<b>${esc(x.title)}</b>${x.desc?`<p>${esc(x.desc)}</p>`:""}`;return x.url?`<a href="${esc(url(x.url))}" target="_blank" rel="noopener">${inner}</a>`:`<div>${inner}</div>`}).join("")}</div>`;break;
    case"timeline":w="s2";b=`<ol class="tl">${it.map(x=>`<li><b>${esc(x.when)}</b><div><strong>${esc(x.title)}</strong>${x.desc?`<p>${esc(x.desc)}</p>`:""}</div></li>`).join("")}</ol>`;break;
    case"facts":b=`<div class="facts">${it.map(x=>{const[k,v]=kp(x);return`<div><b>${esc(v)}</b><small>${esc(k)}</small></div>`}).join("")}</div>`;break;
    case"favorites":b=`<dl class="kv">${it.map(x=>{const[k,v]=kp(x);return`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`}).join("")}</dl>`;break;
    case"faq":b=`<div class="faq">${it.map(x=>`<details><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join("")}</div>`;break;
    case"gallery":w="s2";b=`<div class="gal">${it.map(x=>img(x)?`<img loading="lazy" src="${esc(img(x))}" alt="">`:"").join("")}</div>`;break;
    case"quote":return`<section class="card s2"><p class="quote">${esc(s.text||it[0]||"")}</p></section>`;
    default:b=txt(s.text||s.content||"");
  }
  return`<section class="card ${w}">${h}${b}</section>`;
}
const photoBig=m=>`<div class="pimg">${img(m.photo)?`<img src="${esc(img(m.photo))}" alt="Foto de ${esc(m.name)}">`:`<span class="ini">${esc(ini(m.name))}</span>`}</div>`;
const acts=m=>`<div class="acts"><button class="btn ghost sm" onclick="navigator.clipboard?.writeText(location.href);toast('Link copiado')">Copiar link</button><a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(m.name+" no Takeshi Hub: "+location.href)}">Enviar no WhatsApp</a></div>`;
function profile(m,lay,pv){
  lay=lay||prefs.layout||m.layout||"banner";
  const st=m.status?`<span class="dot ${esc(m.status)}" style="position:static;display:inline-flex;background:var(--bg);color:var(--ink)">${esc(m.status)}</span>`:"",
  about=m.about?sec({type:"text",title:"Biografia",text:m.about}):"",hob=(m.hobbies||[]).length?sec({type:"hobbies",title:"Hobbies",items:m.hobbies}):"",
  secs=(m.sections||[]).map(sec).join(""),side=[{t:"Links",h:links(m)},{t:"Tags",h:tagsH(m)},{t:"Infos",h:kv(m)}].filter(x=>x.h),
  back=pv?"":`<a class="back" href="#membros">← membros</a>`,ac=pv?"":acts(m),cards=t=>side.map(x=>`<div class="card">${t?`<h3>${x.t}</h3>`:""}${x.h}</div>`).join("");
  if(lay==="bento")return`${back}<div class="bento"><div class="card idc s2">${avatar(m)}<div><h1>${esc(m.name)}</h1><div class="role">${esc(m.role||"")}</div></div><p>${esc(m.bio||"")}</p>${st}${ac}</div>${cards()}${about}${hob}${secs}</div>`;
  if(lay==="poster")return`${back}<article class="poster"><header class="ph2">${photoBig(m)}<span class="role">Portfólio${m.role?" · "+esc(m.role):""}</span><h1>${esc(m.name)}</h1><p class="pbio">${esc(m.bio||"")}</p>${st}</header><div class="pgrid">${cards(1)}${about}${hob}${secs}</div><div class="strip">${esc(m.name)} — ${esc(m.role||"membro")}</div>${ac}</article>`;
  if(lay==="terminal")return`${back}<article class="tm"><div class="tbar"><i></i><i></i><i></i><span>${esc(m.id||"user")}@takeshi-hub:~</span></div><div class="tmb"><p class="c">$ whoami</p><h1>${esc(m.name)}</h1><p>${esc(m.role||"")} ${st}</p><p class="c">$ cat bio.txt</p><p>${esc(m.bio||"")}</p>${cards(1)}${about}${hob}${secs}${ac}</div></article>`;
  if(lay==="story")return`${back}<article class="story"><div class="sh">${photoBig(m)}<h1>${esc(m.name)}</h1><div class="role">${esc(m.role||"")}</div><div>${st}</div><p>${esc(m.bio||"")}</p></div>${links(m)}${about}${hob}${secs}${side.filter(x=>x.t!=="Links").map(x=>`<div class="card">${x.h}</div>`).join("")}${ac}</article>`;
  return`${back}<article class="banner"><div class="ptop"><div class="id">${avatar(m)}<div><h1>${esc(m.name)}</h1><div class="role">${esc(m.role||"")}</div>${st}</div></div><p class="pbio">${esc(m.bio||"")}</p></div><div class="pb"><div>${about}${hob}${secs||(about?"":'<section class="card"><p style="color:var(--mut)">Sem seções ainda.</p></section>')}</div><div><div class="card">${side.map(x=>x.h).join("<br>")}${ac}</div></div></div></article>`;
}

/* ---------- efeitos (canvas) ---------- */
const cv=document.createElement("canvas");cv.id="fx";document.body.prepend(cv);const cx=cv.getContext("2d");
let fxMode="none",FP=[],MS={x:-999,y:-999},fxRaf=0,cAc="#f00",cInk="#fff";
const rs=()=>{cv.width=innerWidth;cv.height=innerHeight};rs();
addEventListener("resize",()=>{rs();fxInit()});addEventListener("pointermove",e=>{MS.x=e.clientX;MS.y=e.clientY},{passive:true});
function fxInit(){const n=fxMode==="eyes"?12:fxMode==="rain"?90:70;FP=Array.from({length:n},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,v:.2+Math.random()*1.2,s:.6+Math.random()*2,e:18+Math.random()*22}))}
function fxLoop(){
  fxRaf=0;cx.clearRect(0,0,cv.width,cv.height);
  if(fxMode==="none"||!prefs.eyes||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  for(const p of FP){
    if(fxMode==="stars"){p.y-=p.v*.4;p.x+=Math.sin(p.y/60)*.2;if(p.y<-5){p.y=cv.height+5;p.x=Math.random()*cv.width}const d=Math.hypot(p.x-MS.x,p.y-MS.y)||1;if(d<120){p.x+=(p.x-MS.x)/d*2;p.y+=(p.y-MS.y)/d*2}cx.fillStyle=cAc;cx.globalAlpha=.25+p.s/4;cx.beginPath();cx.arc(p.x,p.y,p.s,0,7);cx.fill()}
    else if(fxMode==="rain"){p.y+=p.v*7;if(p.y>cv.height){p.y=-20;p.x=Math.random()*cv.width}cx.strokeStyle=cAc;cx.globalAlpha=.3;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-1,p.y+p.s*9);cx.stroke()}
    else{const a=Math.atan2(MS.y-p.y,MS.x-p.x),r=p.e*.28;cx.globalAlpha=.5;cx.beginPath();cx.ellipse(p.x,p.y,p.e,p.e*.5,0,0,7);cx.fillStyle=cInk;cx.fill();cx.lineWidth=2;cx.strokeStyle=cAc;cx.stroke();cx.beginPath();cx.arc(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.5,p.e*.28,0,7);cx.fillStyle=cAc;cx.fill();cx.beginPath();cx.arc(p.x+Math.cos(a)*r*1.1,p.y+Math.sin(a)*r*.55,p.e*.12,0,7);cx.fillStyle="#000";cx.fill()}
  }
  cx.globalAlpha=1;fxRaf=requestAnimationFrame(fxLoop);
}
function fx(mode){const c=getComputedStyle(root);cAc=c.getPropertyValue("--ac").trim()||"#f00";cInk=c.getPropertyValue("--ink").trim()||"#fff";fxMode=FXS.includes(mode)?mode:"none";fxInit();cancelAnimationFrame(fxRaf);fxRaf=requestAnimationFrame(fxLoop)}

/* ---------- editor ---------- */
const DSL0=`# skills | Skills
Figma:90
HTML:80
# timeline | Trajetória
2022::Comecei::Primeiros projetos
2024::Freelas::Primeiros clientes
# facts | Em números
Projetos:24
Anos de estrada:3
# favorites | Favoritos
Filme:Blade Runner
Música:Lo-fi
# faq | Perguntas
Aceita encomenda?::Sim, chama no privado.
# quote
Ideias não pedem permissão.`;
const opt=(a,sel)=>a.map(x=>`<option value="${x}"${x===sel?" selected":""}>${(THEMES[x]||[x])[0]}</option>`).join("");
const editor=()=>`<a class="back" href="#membros">← voltar</a><div class="shead"><h2>Criar meu portfólio</h2></div>
<p class="lead" style="margin-top:0">Preencha, veja o resultado ao vivo e copie o comando para mandar no grupo. A foto você envia no WhatsApp, respondendo o comando.</p>
<div class="ed"><form id="edf" class="edf" autocomplete="off">
<label>Nome<input name="name" value="Seu Nome"></label><label>Cargo<input name="role" value="Designer"></label>
<label>Bio curta<input name="bio" value="Uma frase sobre você."></label>
<label>Biografia completa (linha em branco separa parágrafos)<textarea name="about">Conte sua história, do jeito que quiser.</textarea></label>
<label>Hobbies (separados por vírgula, emoji vale)<input name="hobbies" value="🎮 Games, 📚 Livros, 🎧 Lo-fi"></label>
<label>Tags<input name="tags" value="arte, web"></label>
<label>Links (um por linha: Nome::endereço)<textarea name="links">Instagram::instagram.com/voce</textarea></label>
<label>Infos extras (uma por linha: Campo::valor)<textarea name="info">Cidade::Sua cidade</textarea></label>
<label>Seções. Comece cada uma com # tipo | título. Tipos: text, list, skills, projects, timeline, facts, favorites, faq, hobbies, gallery, quote<textarea name="secs" style="min-height:240px">${DSL0}</textarea></label>
<label>Tema<select name="theme">${opt(Object.keys(THEMES),"red")}</select></label>
<label>Layout<select name="layout">${opt(LAYS,"banner")}</select></label>
<label>Efeito de fundo<select name="fx">${opt(FXS,"stars")}</select></label>
<label>Status<select name="status"><option>online</option><option>offline</option><option>ausente</option></select></label>
<label>Cor própria <input type="color" name="accent" value="#ff1e1e"></label><label><span><input type="checkbox" name="useac"> usar a cor acima</span></label>
<label>Foto (só para visualizar aqui)<input type="file" name="photo" accept="image/*"></label>
</form><div class="edp"><div class="pv" id="pv"></div></div></div>
<div class="card" style="margin-top:18px"><h3>Pronto para usar</h3><p>1. Responda uma foto no grupo com este comando:</p><textarea id="edcmd" readonly></textarea><button class="btn sm" data-copy="edcmd">Copiar comando</button>
<p style="margin-top:14px">2. Depois, mande cada seção (um comando por seção):</p><textarea id="edsec" readonly></textarea><button class="btn sm" data-copy="edsec">Copiar seções</button>
<p style="margin-top:14px">Ou, se você edita o JSON na mão:</p><textarea id="edjson" readonly></textarea><button class="btn ghost sm" data-copy="edjson">Copiar JSON</button></div>`;
function dsl(t){const o=[];let c=null;for(const L of t.split("\n")){const m=L.match(/^#\s*(\w+)\s*(?:\|\s*(.*))?$/);if(m){c={type:m[1].toLowerCase(),title:(m[2]||"").trim(),items:[]};o.push(c)}else if(c&&L.trim())c.items.push(L.trim())}
  o.forEach(s=>{if(s.type==="text"||s.type==="quote"){s.text=s.items.join("\n\n");delete s.items}});return o}
function initEditor(){
  const f=$("#edf");let ph="";const csv=v=>v.split(",").map(x=>x.trim()).filter(Boolean),pairs=v=>v.split("\n").map(l=>l.split("::").map(x=>x.trim())).filter(a=>a[0]&&a[1]),q=x=>String(x).replace(/\|/g,"/").replace(/\n+/g," ").trim();
  const run=()=>{
    const d=Object.fromEntries(new FormData(f).entries()),ac=d.useac&&/^#[0-9a-f]{6}$/i.test(d.accent)?d.accent:"";
    const m={id:slug(d.name||"x"),name:d.name||"Sem nome",role:d.role,bio:d.bio,about:d.about,hobbies:csv(d.hobbies),tags:csv(d.tags),status:d.status,theme:d.theme,layout:d.layout,fx:d.fx,links:pairs(d.links).map(([label,url])=>({label,url})),fields:Object.fromEntries(pairs(d.info)),sections:dsl(d.secs)};
    if(ac)m.accent=ac;
    const pv=$("#pv");pv.dataset.theme=m.theme;pv.style.cssText=ac?`--ac:${ac}`:"";pv.innerHTML=profile({...m,photo:ph},m.layout,true);
    let c=`/portfolio ${m.name}`;[["cargo",m.role],["bio",m.bio],["about",(m.about||"").replace(/\n+/g,"\\n")],["hobbies",m.hobbies.join(",")],["tags",m.tags.join(",")],["theme",m.theme],["layout",m.layout],["fx",m.fx],["status",m.status],["accent",ac]].forEach(([k,v])=>v&&(c+=` | ${k}=${q(v).replace(/\\n/g,"\\n")}`));
    m.links.forEach(l=>c+=` | link:${l.label}=${l.url}`);Object.entries(m.fields).forEach(([k,v])=>c+=` | ${k}=${q(v)}`);
    $("#edcmd").value=c;$("#edsec").value=m.sections.map(s=>`/portfolio-secao ${m.name} | ${s.type} | ${s.title} | ${(s.items||[s.text]).map(q).join(" ; ")}`).join("\n");$("#edjson").value=JSON.stringify(m,null,2);
  };
  f.oninput=f.onchange=run;f.photo.onchange=()=>{const fl=f.photo.files[0];if(!fl)return;const r=new FileReader();r.onload=()=>{ph=r.result;run()};r.readAsDataURL(fl)};run();
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-copy]");if(b){navigator.clipboard?.writeText($("#"+b.dataset.copy).value);toast("Copiado")}});

/* ---------- rotas ---------- */
function route(soft){
  const h=location.hash,m=h.startsWith("#/m/")&&all().find(x=>x.id===decodeURIComponent(h.slice(4))),ed=h==="#/editor";
  $("#home").hidden=!!m||ed;$("#profile").hidden=!(m||ed);
  if(ed){apply();if(soft)return;$("#profile").innerHTML=editor();initEditor();fx("none");document.title="Criar portfólio — Takeshi Hub";scrollTo(0,0);return}
  if(m){apply(m.theme&&!prefs.lockTheme?m.theme:null,m.accent);$("#profile").innerHTML=profile(m);fx(prefs.fx||m.fx);document.title=`${m.name} — Takeshi Hub`;if(!soft)scrollTo(0,0)}
  else{apply();fx("none");document.title="Takeshi Hub — o grupo observa, o bot anota";grid();if(!soft&&h.length>1&&!h.startsWith("#/"))setTimeout(()=>$(h)?.scrollIntoView(),30)}
}
addEventListener("hashchange",()=>route());

/* ---------- bot: terminal, comandos, simulador ---------- */
const TERM=[["m","~/takeshi-bot $ "],["","bash iniciar.sh\n"],["g","✔ conectado ao WhatsApp\n"],["m","[grupo] "],["p","Seth: "],["","/portfolio Seth | cargo=Dev | tags=node,termux\n"],["m","[bot]   baixando foto...\n"],["g","✔ api/members.json atualizado\n"],["g","✔ publicado no hub\n"],["m","[site]  polling → novo card em até 30s\n"]];
function typeTerm(){let i=0,out=$("#tout");out.textContent="";const next=()=>{if(i>=TERM.length)return;const[c,t]=TERM[i++],s=document.createElement("span");s.className=c;out.appendChild(s);let k=0;(function ch(){s.textContent+=t[k++]||"";k<=t.length?setTimeout(ch,c?8:22):setTimeout(next,260)})()};next()}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){typeTerm();o.disconnect()}}).observe($("#term"));
const CMDS=[["/portfolio Nome","Responda uma foto. Cria ou atualiza seu portfólio no site. Aceita | cargo= bio= tags= ig= tg= theme= layout= e qualquer campo extra.",1],["/menu","Lista todos os comandos do bot."],["/figurinha","Foto, vídeo ou gif viram figurinha."],["/qr texto","Gera um QR Code."],["/clima cidade","Previsão do tempo."],["/cassino","Fichas virtuais, poker, blackjack e cia."],["/bonus","Bônus diário de fichas."],["/fichas","Seu saldo no cassino."]];
$("#cmds").innerHTML=CMDS.map(([c,d,h])=>`<button class="cmd ${h?"hot":""}" data-c="${esc(c)}"><code>${esc(c)}</code><p>${esc(d)}</p></button>`).join("");
$("#cmds").onclick=e=>{const b=e.target.closest(".cmd");if(b){navigator.clipboard?.writeText(b.dataset.c);toast("Copiado: "+b.dataset.c)}};
$("#simf").onsubmit=e=>{e.preventDefault();const v=$("#sim").value.trim(),ch=$("#chat"),mm=v.match(/^\/portfolio\s+([^|]+)/i);
  ch.insertAdjacentHTML("beforeend",`<div class="b u">${esc(v)}</div>`);
  if(!mm){ch.insertAdjacentHTML("beforeend",`<div class="b k">Isso é só o simulador de <code>/portfolio</code>. Tente: /portfolio Seu Nome</div>`);return}
  const name=mm[1].trim();demo=demo.filter(d=>d.id!=="demo-"+slug(name));demo.unshift({updatedAt:new Date().toISOString(),id:"demo-"+slug(name),name,role:"Preview",bio:"Criado pelo simulador. Some quando você recarrega.",tags:["preview"],status:"online"});
  setTimeout(()=>{ch.insertAdjacentHTML("beforeend",`<div class="b k">✔ Portfólio de <b>${esc(name)}</b> criado. Olhe a grade de membros.</div>`);grid();toast("Card de preview adicionado")},500)};

/* ---------- estúdio ---------- */
$("#sw").innerHTML=Object.entries(THEMES).map(([k,[n,c]])=>`<button data-t="${k}" style="background:${c};color:${["glass","vinho","ouro"].includes(k)?"#111":"#fff"}">${n}</button>`).join("");
$("#sw").onclick=e=>{const b=e.target.closest("button");if(b){prefs.theme=b.dataset.t;prefs.accent="";prefs.lockTheme=true;save()}};
$("#lay").onclick=e=>{const b=e.target.closest("button");if(b){prefs.layout=b.dataset.l;save()}};
$("#acc").oninput=e=>{prefs.accent=e.target.value;save()};
$("#gr").onchange=e=>{prefs.grain=e.target.checked;save()};$("#ey").onchange=e=>{prefs.eyes=e.target.checked;save()};
$("#rst").onclick=()=>{prefs={theme:"red",accent:"",layout:"",fx:"",grain:true,eyes:true};save()};
$("#gear").onclick=()=>{const s=$("#studio");s.hidden=!s.hidden;$("#gear").setAttribute("aria-expanded",!s.hidden)};

$("#sort").onchange=e=>{filter.sort=e.target.value;grid()};
$("#rnd").onclick=()=>{const L=all();if(L.length)location.hash="#/m/"+L[Math.random()*L.length|0].id};
$("#fxs").onclick=e=>{const b=e.target.closest("button");if(b){prefs.fx=b.dataset.f;save()}};
addEventListener("keydown",e=>{if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();if(location.hash.startsWith("#/"))location.hash="#membros";$("#q").focus()}});
/* ---------- boot ---------- */
$$("[data-group]").forEach(a=>a.href=CFG.group);
bigEye();apply();eyes();
load(true).then(()=>{route();setTimeout(()=>$("#load").classList.add("off"),700)});
setInterval(()=>document.hidden||load(false),CFG.poll);
