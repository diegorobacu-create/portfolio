const byId = new Map(projects.map(p=>[p.id,p]));
const unique = arr => [...new Set(arr.filter(id=>byId.has(id)))];
const expand = ids => [...unique(ids),...projects.map(p=>p.id).filter(id=>!ids.includes(id))];
const params=new URLSearchParams(location.search);
let mode=Object.hasOwn(presets,params.get('perfil'))?params.get('perfil'):'general';
let custom=unique((params.get('orden')||'').split(','));
let order=expand(custom.length?custom:presets[mode].ids);
let selected=null;
const recruiter=params.get('vista')==='seleccion';
let vacancy=(params.get('vacante')||'').trim().slice(0,100);
let showAll=!recruiter;
const $=id=>document.getElementById(id);
const asset=(n,kind='page')=>`assets/${kind}-${String(n).padStart(2,'0')}.webp`;
function link(share=false){let u=new URL(location.href);u.search='';u.hash='';if(mode!=='general')u.searchParams.set('perfil',mode);if(custom.length)u.searchParams.set('orden',custom.join(','));if(share||recruiter)u.searchParams.set('vista','seleccion');if(vacancy)u.searchParams.set('vacante',vacancy);return u}
function updateURL(){history.replaceState(null,'',link());}
function render(){
 const visible=showAll?order:order.slice(0,6);
 $('vacancy-badge').hidden=!recruiter;
 if(recruiter){$('vacancy-badge').textContent='Selección para: '+(vacancy|| (mode==='general'?'Diseñador gráfico':presets[mode].label));$('section-intro').textContent='Una selección de trabajos relevantes para esta vacante. Explorá el resto del portfolio cuando quieras.'}
 $('more-wrap').hidden=showAll||order.length<=6;
 const p=byId.get(order[0]);$('featured').innerHTML=`<img src="${asset(p.cover,'thumb')}" alt="${p.title}"><span class="feature-badge">Ver proyecto</span>`;$('featured').onclick=()=>openProject(p.id);$('feature-title').textContent=p.title;
 $('filters').innerHTML=Object.entries(presets).map(([id,p])=>`<button type="button" data-mode="${id}" class="filter ${id===mode&&!custom.length?'active':''}" aria-pressed="${id===mode&&!custom.length}">${p.label}</button>`).join('')+(custom.length?'<button class="filter active" aria-pressed="true" type="button" disabled>Orden personalizado</button>':'');
 $('filters').querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;custom=[];order=expand(presets[mode].ids);updateURL();render()});
 $('mode-label').textContent=custom.length?'Selección personalizada':mode==='general'?'Portfolio completo':`Prioridad: ${presets[mode].label}`;
 $('count').textContent=showAll?`${order.length} proyectos`:`${visible.length} proyectos destacados`;
 $('grid').innerHTML=visible.map((id,i)=>{const p=byId.get(id);return `<button class="project-card" type="button" data-project="${p.id}" aria-label="Ver ${p.title}"><div class="art"><img ${i<4?'':'loading="lazy"'} src="${asset(p.cover,'thumb')}" alt="${p.title}"></div><div class="card-info"><p class="card-category">${p.category}</p><h3>${p.title}</h3><span class="view">Ver proyecto <b>+</b></span></div></button>`}).join('');
 $('grid').querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>openProject(b.dataset.project));
 if(!$('editor').hidden)renderEditor();
}
function renderEditor(){
 $('editor-list').innerHTML=order.map((id,i)=>`<div class="editor-row"><span class="editor-num">${i+1}</span><strong>${byId.get(id).title}</strong><div><button type="button" data-move="${i}" data-dir="-1" ${i===0?'disabled':''} aria-label="Subir ${byId.get(id).title}">Subir</button><button type="button" data-move="${i}" data-dir="1" ${i===order.length-1?'disabled':''} aria-label="Bajar ${byId.get(id).title}">Bajar</button></div></div>`).join('');
 $('editor-list').querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{const i=+b.dataset.move,j=i+(+b.dataset.dir);[order[i],order[j]]=[order[j],order[i]];custom=[...order];updateURL();render()});
}
function openProject(id){
 selected=id;const p=byId.get(id);$('detail-category').textContent=p.category;$('detail-title').textContent=p.title;$('detail-description').textContent=p.desc;
 $('detail-progress').textContent=`${order.indexOf(id)+1} / ${order.length}`;
 $('gallery').innerHTML=p.pages.map(n=>`<figure><img loading="lazy" src="${asset(n)}" alt="${p.title}, lámina del portfolio"></figure>`).join('');
 if(!$('detail').open)$('detail').showModal();$('detail').scrollTop=0;
 $('previous').disabled=order.indexOf(id)===0;$('next').disabled=order.indexOf(id)===order.length-1;
}
$('back').onclick=()=>$('detail').close();$('previous').onclick=()=>openProject(order[order.indexOf(selected)-1]);$('next').onclick=()=>openProject(order[order.indexOf(selected)+1]);
$('customize').onclick=()=>{$('editor').hidden=false;renderEditor();$('editor').scrollIntoView({behavior:'smooth',block:'start'})};
$('close-editor').onclick=()=>$('editor').hidden=true;
$('reset').onclick=()=>{custom=[];order=expand(presets[mode].ids);updateURL();render()};
let toastTimeout;
async function copyLink(){
 const u=link(true).toString();
 try{await navigator.clipboard.writeText(u);$('toast').textContent='Enlace copiado';}
 catch{$('toast').textContent='Copiá el enlace desde la barra de direcciones.'}
 $('toast').classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$('toast').classList.remove('show'),3300);
}
$('copy').onclick=copyLink;$('copy-custom').onclick=copyLink;
$('vacancy-name').value=vacancy;$('vacancy-name').oninput=e=>{vacancy=e.target.value.trim().slice(0,100);updateURL()};
$('more').onclick=()=>{showAll=true;render()};
if(recruiter){document.body.classList.add('recipient');$('customize').parentElement.hidden=true;$('filters').hidden=true;}
render();
