/* Els Mishus · funciones comunes: datos, fichas, efectos, cabecera y contacto */
window.EM=(()=>{
"use strict";
const C={
 email:"elsmishus@gmail.com",
 whatsapp:"34608915305", telefono:"608 915 305",
 instagram:"https://www.instagram.com/elsmishus",
 facebook:"https://www.facebook.com/elsmishus",
 iban:"ES59 0182 8618 9502 0243 5380", banco:"BBVA",
 teaming:"https://www.teaming.net/elsmishus", amazon:"https://www.amazon.es/hz/wishlist/ls/2US8B59QJGNF5",
 wallapop:"", /* enlace a tu perfil de Wallapop: ponlo aquí */
 colonias:null, /* número de colonias activas: ponlo aquí (p. ej. 12) para que salga el contador */
 recordOtto:"https://script.google.com/macros/s/AKfycbwOJfD3jxytQqKGYxWEydgnPNUTzGCQpUmO6NDn5gD33v5NiRnv8ZFR9kfAOfuzDrk/exec" /* dirección del script de Google que guarda el récord común del juego de Otto */
};
/* Historias con antes y después. Pon dos fotos en img/historias/ y añade una entrada.
   Las que llevan ejemplo:true solo sirven para ver cómo queda: quítalas cuando haya fotos reales. */
const HISTORIAS=[
 {nombre:"De la camilla al suelo calentito",antes:"img/rescate-antes.jpg",despues:"img/rescate-despues.jpg",formato:"3/4",
  texto:"Caso real: llegó al veterinario siendo un gatito diminuto, con los ojos muy dañados y el pelo hecho un desastre. Hoy está sano, peludo y ronroneando. Desliza para ver el cambio."}
];
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const foto=f=>/^fotos\/[a-f0-9]+\.(jpg|png|webp|gif)$/.test(f||"")?f:"";
const wa=t=>`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;
const mail=(s,b="")=>`mailto:${C.email}?subject=${encodeURIComponent(s)}${b?"&body="+encodeURIComponent(b):""}`;
const guarda={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},
 sget:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},sset:(k,v)=>{try{sessionStorage.setItem(k,v)}catch(e){}}};
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const sexoTxt=g=>g.sexo==="Hembra"?"Hembra":g.sexo==="Macho"?"Macho":"";
const sexoIco=g=>g.sexo==="Hembra"||g.sexo==="Macho"?`<i class="sx ${g.sexo==="Hembra"?"h":"m"}" role="img" aria-label="${g.sexo}" title="${g.sexo}">${svg(g.sexo==="Hembra"?"hembra":"macho")}</i>`:"";
const img=(g,alt)=>foto(g.foto)?`<img src="${esc(g.foto)}" alt="${esc(alt)}" loading="lazy" decoding="async">`:`<span class="inicial">${esc((g.nombre||"?").charAt(0).toUpperCase())}</span>`;
let D={enAdopcion:[],adoptados:[],totalAdoptados:0,totalRescatados:0};

/* ---------- iconos SVG ligeros, trazo redondeado como el logo ---------- */
const HUELLA='<path d="M12 21c-3.4 0-6-1.9-6-4.3 0-2.2 2.6-5.2 6-5.2s6 3 6 5.2c0 2.4-2.6 4.3-6 4.3z"/><ellipse cx="5.2" cy="10.4" rx="2" ry="2.6"/><ellipse cx="9.3" cy="5.8" rx="2" ry="2.7"/><ellipse cx="14.7" cy="5.8" rx="2" ry="2.7"/><ellipse cx="18.8" cy="10.4" rx="2" ry="2.6"/>';
const I={
 inicio:'<path d="M3 11 12 4l9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
 nosotros:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 gato:'<path d="M5 10V3l4.5 3.5h5L19 3v7c0 6-3.2 10-7 10s-7-4-7-10z"/><path d="M9.5 12.5h.01M14.5 12.5h.01"/><path d="M11 15.5h2"/>',
 casa:'<path d="M3 11 12 4l9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M12 17.5s-3-1.8-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.2-3 4-3 4z"/>',
 ayuda:'<path d="M3 15c3-1 5 .5 7 2h5a1.6 1.6 0 0 0 0-3.2h-3.5"/><path d="M3 20c6 2.5 11 2 18-4.5a1.6 1.6 0 0 0-2.3-2.2l-5 3.6"/><path d="M16 9.5s-3.5-2-3.5-4.3a2 2 0 0 1 3.5-1.3 2 2 0 0 1 3.5 1.3c0 2.3-3.5 4.3-3.5 4.3z"/>',
 blog:'<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4"/><path d="M8.5 12h7M8.5 15.5h7"/>',
 tienda:'<path d="M4 8h16l-1.2 11.2a1 1 0 0 1-1 .8H6.2a1 1 0 0 1-1-.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/><path d="M12 16.5s-2.5-1.5-2.5-3.2a1.3 1.3 0 0 1 2.5-.6 1.3 1.3 0 0 1 2.5.6c0 1.7-2.5 3.2-2.5 3.2z"/>',
 camara:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 hembra:'<circle cx="12" cy="9" r="5.5"/><path d="M12 14.5V22M8.5 18.5h7"/>',
 macho:'<circle cx="10" cy="14" r="5.5"/><path d="M14 10l6-6M15 4h5v5"/>',
 flechas:'<path d="m9 7-5 5 5 5M15 7l5 5-5 5"/>'
};
const svg=(k,cls="")=>`<svg viewBox="0 0 24 24" aria-hidden="true"${cls?` class="${cls}"`:""}>${I[k]}</svg>`;

/* ---------- tarjetas y filtros ---------- */
const ACENTOS=[[/\btimid([oa]s?)\b/gi,"tímid$1"],[/\bsimpatic/gi,"simpátic"],[/\bcariños/gi,"cariños"]];
const pulir=t=>{t=(t||"").trim();ACENTOS.forEach(([a,b])=>t=t.replace(a,b));return t.charAt(0).toUpperCase()+t.slice(1)};
const INVITA=["Pregúntanos por mí: tengo mucho que contar.","Aún me estoy dejando conocer… ¿me escribes?","Mi historia cabe en un ronroneo. ¡Pregunta por mí!","Busco sofá, mimos y alguien como tú."];
const frase=g=>g.caracter?pulir(g.caracter):INVITA[[...g.nombre].reduce((a,c)=>a+c.charCodeAt(0),0)%INVITA.length];
function meses(e){e=(e||"").toLowerCase();let m=e.match(/(\d+)\s*mes/);if(m)return +m[1];m=e.match(/(\d+)\s*año/);if(m)return 12*m[1];if(/menos de 1 mes/.test(e))return 0;return null}
const GRUPOS=[
 {t:"Adopción",o:[["juntos","Van juntos",g=>g.juntos.length>0],["solo","Adopción individual",g=>!g.juntos.length]]}
];
const fotosDe=g=>(Array.isArray(g.fotos)&&g.fotos.length?g.fotos:[g.foto]).filter(foto);
/* fotos de la ficha: se deslizan con el dedo, con flechas o con el teclado */
function carrusel(g){
 const fs=fotosDe(g);
 if(fs.length<2)return `<div class="img">${img(g,"Foto de "+g.nombre)}</div>`;
 return `<div class="img carrusel" tabindex="0" aria-roledescription="carrusel" aria-label="Fotos de ${esc(g.nombre)}"><div class="pista">${fs.map((f,k)=>`<img src="${esc(f)}" alt="Foto ${k+1} de ${fs.length} de ${esc(g.nombre)}" ${k?'loading="lazy"':""} decoding="async">`).join("")}</div>
  <button class="flecha ant" type="button" aria-label="Foto anterior">‹</button><button class="flecha sig" type="button" aria-label="Foto siguiente">›</button>
  <div class="puntos">${fs.map((_,k)=>`<button type="button" aria-label="Ver foto ${k+1}"${k?"":' aria-current="true"'}></button>`).join("")}</div></div>`;
}
function activaCarrusel(c){
 if(!c||!c.classList.contains("carrusel"))return;
 const pista=c.querySelector(".pista"),n=pista.children.length,pts=[...c.querySelectorAll(".puntos button")];
 const actual=()=>Math.round(pista.scrollLeft/pista.clientWidth);
 const ve=k=>{k=(k+n)%n;pista.scrollTo({left:k*pista.clientWidth,behavior:reduce?"auto":"smooth"})};
 const marca=()=>{const k=actual();pts.forEach((b,j)=>b.toggleAttribute("aria-current",j===k))};
 pista.addEventListener("scroll",()=>requestAnimationFrame(marca),{passive:true});
 c.querySelector(".ant").onclick=()=>ve(actual()-1);c.querySelector(".sig").onclick=()=>ve(actual()+1);
 pts.forEach((b,k)=>b.onclick=()=>ve(k));
 c.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"){e.preventDefault();ve(actual()-1)}else if(e.key==="ArrowRight"){e.preventDefault();ve(actual()+1)}});
}
function tarjeta(g,i,n){
 const sub=[g.edad].filter(Boolean).join(" · ");
 const sello=g.estado==="Reservado"?'<span class="sello res">Reservado</span>':g.juntos.length?`<span class="sello">Va con ${esc(g.juntos.join(", "))}</span>`:"";
 return `<button class="gato" data-i="${i}" data-r style="--i:${n%4}" aria-label="Conocer a ${esc(g.nombre)}"><div class="marco">${img(g,"Foto de "+g.nombre)}${sello}${fotosDe(g).length>1?`<span class="nfotos" aria-label="${fotosDe(g).length} fotos">${svg("camara")}${fotosDe(g).length}</span>`:""}<span class="frase">${esc(frase(g))}</span></div><div class="pie"><b>${esc(g.nombre)}${sexoIco(g)}</b>${sub?`<span>${esc(sub)}</span>`:""}</div></button>`;
}
let estadoFiltro={};
function rejilla(el,max){
 const activos=GRUPOS.flatMap(G=>G.o.filter(([k])=>estadoFiltro[G.t]===k));
 const L=D.enAdopcion.map((g,i)=>[g,i]).filter(([g])=>activos.every(([,,f])=>f(g)));
 const V=max?L.slice(0,max):L;
 el.innerHTML=V.map(([g,i],n)=>tarjeta(g,i,n)).join("")||(D.enAdopcion.length?'<div class="vacio"><h3>Ningún michi con esta combinación</h3><p>Prueba a quitar algún filtro.</p></div>':'<div class="vacio"><h3>¡Ahora mismo todos tienen familia!</h3><p>Milagro gatuno. Síguenos en Instagram para conocer a los próximos.</p></div>');
 const r=el.parentElement.querySelector(".resultado");if(r)r.textContent=activos.length?`${L.length} de ${D.enAdopcion.length} gatos`:`${D.enAdopcion.length} gatos esperando familia`;
 revela(el);
}
function filtros(caja,el,max){
 const G=GRUPOS.map(G=>({...G,o:G.o.filter(([,,f])=>D.enAdopcion.some(f))})).filter(G=>G.o.length);
 caja.innerHTML=`<div class="grupo"><button class="chip" data-todos aria-pressed="true">Todos</button>`+
  G.map(g=>`<div class="opciones" role="group" aria-label="${g.t}">${g.o.map(([k,t])=>`<button class="chip" data-g="${g.t}" data-k="${k}" aria-pressed="false">${t}</button>`).join("")}</div>`).join("")+`<span class="resultado" aria-live="polite"></span></div>`;
 caja.onclick=e=>{const b=e.target.closest(".chip");if(!b)return;
  if(b.hasAttribute("data-todos"))estadoFiltro={};else estadoFiltro[b.dataset.g]=estadoFiltro[b.dataset.g]===b.dataset.k?undefined:b.dataset.k;
  caja.querySelectorAll("[data-k]").forEach(x=>x.setAttribute("aria-pressed",estadoFiltro[x.dataset.g]===x.dataset.k));
  caja.querySelector("[data-todos]").setAttribute("aria-pressed",!Object.values(estadoFiltro).some(Boolean));
  rejilla(el,max)};
 rejilla(el,max);
}
document.addEventListener("click",e=>{const b=e.target.closest(".gato[data-i]");if(b)abre(D.enAdopcion[+b.dataset.i])});

function abre(g){
 const filas=[["Sexo",sexoTxt(g)],["Edad",g.edad],["Color",g.color],["Carácter",g.caracter&&pulir(g.caracter)],["Convive con gatos",g.compatibleGatos],["Test FeLV/FIV",g.felv],["Esterilizado",g.esterilizado],["Se adopta con",g.juntos.join(", ")]].filter(([,v])=>v);
 let dlg=$("#dlg");if(!dlg){dlg=document.createElement("dialog");dlg.id="dlg";document.body.append(dlg);dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()})}
 dlg.setAttribute("aria-label","Ficha de "+g.nombre);
 dlg.innerHTML=`<button class="cerrar" aria-label="Cerrar">×</button><div class="ficha">${carrusel(g)}<div class="txt">
  ${g.estado==="Reservado"?'<span class="sello res" style="position:static;align-self:flex-start">Reservado</span>':""}<h2>${esc(g.nombre)}</h2>
  <dl>${filas.map(([t,v])=>`<dt>${t}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
  ${g.juntos.length?`<p class="nota">${esc(g.nombre)} es inseparable de ${esc(g.juntos.join(", "))}: se van juntitos a casa, como un pack 2x1 de amor.</p>`:""}
  <div class="envios" style="margin-top:auto"><a class="btn" target="_blank" rel="noopener" href="${esc(wa(`¡Hola! Me interesa adoptar a ${g.nombre}.`))}">Quiero adoptar a ${esc(g.nombre)}</a><a class="btn borde" href="${esc(mail("Adopción de "+g.nombre))}">Escribir un correo</a></div>
 </div></div>`;
 dlg.querySelector(".cerrar").onclick=()=>dlg.close();
 dlg.showModal();activaCarrusel(dlg.querySelector(".carrusel"));
}

/* ---------- aparición al hacer scroll y contadores ---------- */
const io="IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;io.unobserve(t);
 if(t.dataset.cuenta!==undefined)cuenta(t);else t.classList.add("in")}),{threshold:.14,rootMargin:"0px 0px -6% 0px"}):null;
function revela(raiz=document){
 raiz.querySelectorAll("[data-r]:not(.in),.subraya:not(.in),[data-cuenta]:not([data-hecho])").forEach(el=>{
  if(el.hasAttribute("data-r")&&!el.style.getPropertyValue("--i")){const her=[...el.parentElement.children].filter(x=>x.hasAttribute("data-r"));el.style.setProperty("--i",Math.min(her.indexOf(el),6))}
  if(io)io.observe(el);else{el.classList.add("in");if(el.dataset.cuenta!==undefined)cuenta(el)}});
}
function cuenta(el){
 el.dataset.hecho=1;const n=+el.dataset.cuenta||0;
 if(reduce){el.textContent=n;return}
 const t=performance.now(),f=x=>{const p=Math.min(1,(x-t)/1400);el.textContent=Math.round(n*(1-(1-p)**4));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f);
}
function cifras(el){
 const L=[[D.totalAdoptados||D.adoptados.length,"adopciones"],[D.totalRescatados,"gatos rescatados"],C.colonias?[C.colonias,"colonias activas"]:[D.enAdopcion.length,"esperan familia"]];
 el.innerHTML=L.map(([n,t])=>`<div><b data-cuenta="${+n||0}">0</b><span>${t}</span></div>`).join("");revela(el);
}
const yJunto=l=>l.length<2?l.join(""):l.slice(0,-1).join(", ")+" y "+l[l.length-1];
/* finales felices: los que se adoptaron juntos salen abrazados en una sola tarjeta */
function felices(el,max=99){
 const u=[];
 D.adoptados.filter(g=>foto(g.foto)).forEach(g=>{const ult=u[u.length-1];if(g.pack&&ult&&ult[0].pack===g.pack)ult.push(g);else u.push([g])});
 let sel=u;
 if(u.length>max){/* en la portada: mezcla adopciones sueltas y conjuntas para que se vean las dos */
  const sol=u.filter(p=>p.length<2),jun=u.filter(p=>p.length>1);sel=[];
  while(sel.length<max&&(sol.length||jun.length)){if(sol.length)sel.push(sol.shift());if(jun.length&&sel.length<max)sel.push(jun.shift())}}
 el.innerHTML=sel.slice(0,max).map(p=>p.length<2
  ?`<div class="feliz"><img src="${esc(p[0].foto)}" alt="${esc(p[0].nombre)}" loading="lazy" decoding="async"><b>${esc(p[0].nombre)}</b></div>`
  :`<div class="feliz pack n${Math.min(p.length,4)}"><div class="abrazo">${p.slice(0,4).map((g,k)=>`<img src="${esc(g.foto)}" alt="${esc(g.nombre)}" loading="lazy" decoding="async" style="--k:${k}">`).join("")}<span class="corazon" aria-hidden="true">${svg("nosotros")}</span></div><b>${esc(yJunto(p.map(g=>g.nombre)))}</b><span class="juntos">Adoptados juntos</span></div>`).join("");
}
const conFoto=()=>[...D.enAdopcion,...D.adoptados].filter(g=>foto(g.foto));

/* ---------- comparador antes / después (ratón, táctil y teclado) ---------- */
function comparador(caja,txt,pest){
 const pinta=k=>{const h=HISTORIAS[k];
  const fm=h.formato||"4/3",tam=(r,max)=>{caja.style.aspectRatio=r;caja.style.width=`min(100%, calc(76vh * ${r})${max?", "+max+"px":""})`;caja.style.marginInline="auto"};tam(fm);
  caja.innerHTML=`${h.ejemplo?'<span class="ejemplo">Ejemplo</span>':""}<img src="${esc(h.antes)}" alt="${esc(h.nombre)}, antes"${h.ejemplo?' style="filter:grayscale(1) contrast(.85) brightness(.9)"':""}><img class="despues" src="${esc(h.despues)}" alt="${esc(h.nombre)}, después">
   <span class="linea"></span><span class="tirador">${svg("flechas")}</span><span class="etq izq">Antes</span><span class="etq der">Después</span>
   <input type="range" min="0" max="100" value="50" aria-label="Comparar antes y después de ${esc(h.nombre)}" aria-valuetext="50 % después">`;
  /* la caja toma la forma real de la foto: ni se recorta ni se amplía más que su tamaño original */
  const im=caja.querySelector("img"),fija=()=>{if(im.naturalWidth)tam(im.naturalWidth+"/"+im.naturalHeight,im.naturalWidth)};im.complete?fija():im.addEventListener("load",fija);
  txt.textContent=h.texto;const r=caja.querySelector("input");
  const pon=v=>{v=Math.max(0,Math.min(100,v));caja.style.setProperty("--p",v+"%");r.value=v;r.setAttribute("aria-valuetext",Math.round(100-v)+" % después")};
  r.oninput=()=>pon(+r.value);
  let arrastra=false;const x=e=>{const b=caja.getBoundingClientRect();return (e.clientX-b.left)/b.width*100};
  r.style.pointerEvents="none";
  caja.onpointerdown=e=>{arrastra=true;caja.setPointerCapture(e.pointerId);pon(x(e));r.focus({preventScroll:true})};
  caja.onpointermove=e=>{if(arrastra)pon(x(e))};
  caja.onpointerup=caja.onpointercancel=()=>arrastra=false;
  pon(50);
 };
 if(pest&&HISTORIAS.length>1){pest.innerHTML=HISTORIAS.map((h,k)=>`<button class="chip" aria-pressed="${!k}" data-h="${k}">${esc(h.nombre)}</button>`).join("");
  pest.onclick=e=>{const b=e.target.closest("[data-h]");if(!b)return;pest.querySelectorAll("[data-h]").forEach(x=>x.setAttribute("aria-pressed",x===b));pinta(+b.dataset.h)}}
 pinta(0);
}

/* ---------- rastro de huellas (solo escritorio, desactivable) ---------- */
function huellas(){
 const apto=matchMedia("(min-width:900px) and (hover:hover) and (pointer:fine)").matches&&!reduce;
 const b=document.createElement("button");b.className="interruptor";b.setAttribute("role","switch");
 let on=guarda.get("huellas")!=="no";
 const etq=()=>{b.setAttribute("aria-checked",on);b.innerHTML=`<i aria-hidden="true"></i>Rastro de huellas`};etq();
 b.onclick=()=>{on=!on;guarda.set("huellas",on?"si":"no");etq()};
 document.body.append(b);if(!apto)return;
 const pool=Array.from({length:14},()=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("class","huella");s.setAttribute("aria-hidden","true");s.innerHTML=HUELLA;document.body.append(s);return s});
 let k=0,lx=null,ly=null,lado=1,pend=null;
 addEventListener("pointermove",e=>{if(!on||e.pointerType!=="mouse")return;pend=e;},{passive:true});
 const paso=()=>{if(pend){const e=pend;pend=null;
   if(lx===null){lx=e.clientX;ly=e.clientY}
   const dx=e.clientX-lx,dy=e.clientY-ly,d=Math.hypot(dx,dy);
   if(d>70){const a=Math.atan2(dy,dx),ox=-Math.sin(a)*9*lado,oy=Math.cos(a)*9*lado;lado*=-1;
    const s=pool[k++%pool.length];s.classList.remove("pisa");
    s.style.transform=`translate3d(${e.clientX+ox+14}px,${e.clientY+oy+14}px,0) rotate(${a*180/Math.PI+90}deg)`;
    void s.getBoundingClientRect();s.classList.add("pisa");lx=e.clientX;ly=e.clientY}}
  requestAnimationFrame(paso)};
 requestAnimationFrame(paso);
}

/* ---------- indicador líquido del menú ---------- */
function liquido(nav,clave){
 const ul=nav.querySelector("ul"),g=document.createElement("span");g.className="gota";ul.prepend(g);
 const links=[...ul.querySelectorAll("a")],act=links.find(a=>a.getAttribute("aria-current")==="page");
 const lleva=(a,anim=true)=>{if(!a){g.classList.remove("lista");return}
  if(!anim){g.style.transition="none"}
  g.style.setProperty("--x",a.offsetLeft+"px");g.style.setProperty("--w",a.offsetWidth+"px");
  if(!reduce&&anim){g.classList.remove("estira");void g.offsetWidth;g.classList.add("estira")}
  g.classList.add("lista");if(!anim){void g.offsetWidth;g.style.transition=""}};
 /* viene de otra página: la gota sale de donde estaba y fluye hasta la actual */
 const antes=links[+guarda.sget(clave)];
 if(antes&&antes!==act&&!reduce){lleva(antes,false);requestAnimationFrame(()=>requestAnimationFrame(()=>lleva(act)))}else lleva(act,false);
 links.forEach((a,i)=>a.addEventListener("click",()=>guarda.sset(clave,links.indexOf(act))));
 if(nav.classList.contains("menu-alto")){
  links.forEach(a=>a.addEventListener("mouseenter",()=>{nav.classList.add("hover");links.forEach(x=>x.classList.toggle("sobre",x===a));lleva(a)}));
  ul.addEventListener("mouseleave",()=>{nav.classList.remove("hover");links.forEach(x=>x.classList.remove("sobre"));lleva(act)});
 }
 addEventListener("resize",()=>lleva(act,false));
 document.fonts&&document.fonts.ready.then(()=>lleva(act,false));
}

/* ---------- gatito que salta de opción en opción en el menú superior ---------- */
function gatito(nav){
 const ul=nav.querySelector("ul"),links=[...ul.querySelectorAll("a")],act=links.find(a=>a.getAttribute("aria-current")==="page")||links[0];
 const g=document.createElement("span");g.className="gatito";g.setAttribute("aria-hidden","true");g.title="Otto";
 g.innerHTML='<svg viewBox="0 0 34 28"><path class="cola" d="M8.5 25.5c-5.5.5-8-4.5-4.5-8.5"/><path d="M9 27c-2.6 0-3.6-2.4-2.6-5.6C7.6 17 11 13.6 15.5 13.6H19c3.3 0 5.6 2.3 5.6 5.6V27z"/><path d="M16.6 9.2 17.2 2l4.3 4.4h2.2L28 2l.6 7.2c.9 1.1 1.4 2.5 1.4 4 0 3.9-3.2 6.4-6.8 6.4s-6.8-2.5-6.8-6.4c0-1.5.4-2.9 1.2-4z"/><circle class="ojo" cx="20.6" cy="12.4" r=".95"/><circle class="ojo" cx="25.8" cy="12.4" r=".95"/></svg>';
 ul.append(g);
 let x=0,dir=1,anim=null;
 const sitio=a=>a.offsetLeft+a.offsetWidth/2-17;
 const pon=(nx,d)=>{x=nx;dir=d;g.style.transform=`translate3d(${x}px,0,0) scaleX(${dir})`};
 const salta=a=>{const nx=sitio(a);if(Math.abs(nx-x)<2)return;
  const d=nx>x?1:-1;
  if(reduce){pon(nx,d);return}
  let from=x;if(anim){const m=new DOMMatrixReadOnly(getComputedStyle(g).transform);from=m.m41;anim.cancel()}
  const dist=Math.abs(nx-from),alto=Math.min(26,10+dist*.12),dur=Math.min(560,300+dist*.9);
  anim=g.animate([
   {transform:`translate3d(${from}px,0,0) scaleX(${d}) scaleY(.86)`},
   {transform:`translate3d(${from+(nx-from)*.15}px,${-alto*.45}px,0) scaleX(${d}) scaleY(1.06)`,offset:.18},
   {transform:`translate3d(${(from+nx)/2}px,${-alto}px,0) scaleX(${d}) rotate(${-8*d}deg)`,offset:.5},
   {transform:`translate3d(${nx}px,0,0) scaleX(${d}) scaleY(.84)`,offset:.86},
   {transform:`translate3d(${nx}px,0,0) scaleX(${d}) scaleY(1)`}],{duration:dur,easing:"cubic-bezier(.3,.6,.4,1)"});
  pon(nx,d);anim.onfinish=()=>anim=null;
 };
 links.forEach(a=>a.addEventListener("mouseenter",()=>salta(a)));
 ul.addEventListener("mouseleave",()=>salta(act));
 const coloca=()=>{pon(sitio(act),dir);g.classList.add("listo")};
 coloca();addEventListener("resize",coloca);document.fonts&&document.fonts.ready.then(coloca);
}


/* ---------- El armario de Otto ----------
   Otto se cambia solo según la fecha. Lo usan la visita, el botón, la portada y el juego.
   Para ver un conjunto cualquier día, añade a la dirección ?otto= y su nombre: juega.html?otto=pascua
   Cada pieza es [forma, color] rellena, o [forma, color, grosor] si es un trazo, en las medidas del dibujo de Otto (34 x 28). */
const bufanda=(c,r)=>[["M17.2 17.6c3.6 2.5 8.6 2.5 12.2 0l.5 2.3c-3.9 2.8-9.3 2.8-13.2 0z",c],["M18.4 20.2l3.1.9-.9 5.6-3.2-.6z",c],
 ["M18.1 22.1l3.1.7-.2 1.2-3.1-.7zM20.6 19.2l1.5.3-.2 2.2-1.6-.3zM25.3 19.4l1.5-.4.4 2.1-1.6.5z",r]];
const pajarita=(c,n)=>[["M23.4 20.2l-4.6-2.3v4.6zM23.4 20.2l4.6-2.3v4.6z",c],["M23.4 18.9a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 1 1 0-2.6z",n]];
const panuelo=c=>[["M17.2 17.7c3.6 2.3 8.6 2.3 12.2 0l.3 1.7-6 6.2-6.3-6z",c]];
const LAZO="M16.2 7.6l3.7-6.3c.9-1.7.3-3.5-1.1-3.5s-2 1.8-1.1 3.5l3.7 6.3";
const CORAZON=(x,y)=>`M${x} ${y}c-1.3-1.1-2.5-2-2.5-3.3 0-1.7 1.9-2.1 2.5-.7.6-1.4 2.5-1 2.5.7 0 1.3-1.2 2.2-2.5 3.3z`;
const ARMARIO={
 navidad:[...bufanda("#C8102E","#fff"),["M18.6 6.4C18.8 1.6 21.4-2.6 25.2-2.8c3.4-.1 5.6 2 6.2 5.2-2-1.3-3.9-.6-4.7 4z","#C8102E"],
  ["M18.4 4.4h8.6a2.05 2.05 0 0 1 0 4.1h-8.6a2.05 2.05 0 0 1 0-4.1zM31.3.8a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 1 1 0-4.8z","#CDB9A6"],
  ["M18.4 4.9h8.6a1.55 1.55 0 0 1 0 3.1h-8.6a1.55 1.55 0 0 1 0-3.1zM31.3 1.3a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 1 1 0-3.8z","#fff"]],
 /* diadema con dos corazones y pajarita */
 valentin:[...pajarita("#D7263D","#fff"),["M20.5 6.6L18.8 1.5M25 6.6L27 1.5","#D7263D",.8],["M17.2 7.8c3.5-2.2 8.7-2.2 12.2 0","#D7263D",1.3],[CORAZON(18.6,2.2)+CORAZON(27.2,2.2),"#D7263D"]],
 /* orejas de conejo y pajarita */
 pascua:[...pajarita("#8FC1A9","#F6C453"),
  ["M19.2 7C15.8 2.5 15.6-3.7 17.8-4.3 20.2-4.9 22.3.6 22.4 6.4zM24.2 6.4C24.3.6 26.4-4.9 28.8-4.3 31-3.7 30.8 2.5 27.4 7z","#CDB9A6",.9],
  ["M19.2 7C15.8 2.5 15.6-3.7 17.8-4.3 20.2-4.9 22.3.6 22.4 6.4zM24.2 6.4C24.3.6 26.4-4.9 28.8-4.3 31-3.7 30.8 2.5 27.4 7z","#fff"],
  ["M19.7 5.2C17.7 2.2 17.3-1.9 18.3-2.3c1.2-.3 2.3 3.5 2.7 7.3zM25.6 5C26 1.2 27.1-2.6 28.3-2.3c1 .4.600 4.5-1.4 7.5z","#F4B6C2"],
  ["M17.4 7.9c3.4-2 8.5-2 11.9 0","#8FC1A9",1.4]],
 /* rosa en la oreja, con sus hojas, y pañuelo */
 santjordi:[...panuelo("#C8102E"),["M18.2 6.8c-2.7.7-4.3-.5-4.6-2.6 2.3-.3 4 .5 4.6 2.6zM20 7c.6 2.4 2.3 3.3 4.4 2.7-.3-2.2-2-3.2-4.4-2.7z","#4F8A4B"],
  ["M19.2 1a3.5 3.5 0 1 1 0 7 3.5 3.5 0 1 1 0-7z","#C8102E"],["M17.3 4.6c.2-1.8 3.2-2.2 3.8-.4.4 1.5-1.7 2.4-2.5 1.2M17.2 5.9c1.3 1.4 3.7 1.2 4.5-.5","#7E0A1D",.6]],
 /* corona: es su día */
 diagato:[...panuelo("#3E6FA8"),["M17.9 7.7L17.4.8l3.2 2.9 2.7-4.7 2.7 4.7 3.2-2.9-.5 6.9z","#A8741A",.8],["M17.9 7.7L17.4.8l3.2 2.9 2.7-4.7 2.7 4.7 3.2-2.9-.5 6.9z","#F2B632"],
  ["M23.3 3.7a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 1 1 0-2.4z","#C8102E"],["M19.9 4.6a.8.8 0 1 1 0 1.6.8.800 0 1 1 0-1.6zM26.7 4.6a.8.8 0 1 1 0 1.6.8.800 0 1 1 0-1.6z","#fff"]],
 /* lazo rosa del cáncer de mama y bufanda rosa */
 lazorosa:[...bufanda("#EC6FA0","#FBD3E1"),[LAZO,"#fff",3],[LAZO,"#E83E8C",1.9]],
 /* sombrero de bruja y pañuelo */
 halloween:[...panuelo("#F07F13"),["M15.4 7.9c0-1.6 3.5-2.5 7.9-2.5s7.9.9 7.9 2.5-3.5 2-7.9 2-7.9-.4-7.9-2zM18.8 6.5C20.2 2.5 21.5-1.5 24.8-4.5c1.6-.3 3 .3 3.9 1.7-1.6-.2-2.7.3-3.3 1.3.8 2.7 1.4 5.3 2.3 8z","#CDB9A6",.8],
  ["M15.4 7.9c0-1.6 3.5-2.5 7.9-2.5s7.9.9 7.9 2.5-3.5 2-7.9 2-7.9-.4-7.9-2zM18.8 6.5C20.2 2.5 21.5-1.5 24.8-4.5c1.6-.3 3 .3 3.9 1.7-1.6-.2-2.7.3-3.3 1.3.8 2.7 1.4 5.3 2.3 8z","#6B3FA0"],
  ["M19.3 5.1c2.5.8 5.5.8 8 0l.6 2c-3 .9-6.3.9-9.3 0z","#F07F13"]]
};
/* domingo de Pascua de cada año, contado en días */
const dia=(a,m,d)=>Date.UTC(a,m-1,d)/864e5;
const pascua=y=>{const a=y%19,b=Math.floor(y/100),c=y%100,d=b>>2,e=b%4,g=Math.floor((8*b+13)/25),h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;
 return dia(y,Math.floor(n/31),n%31+1)};
/* qué toca hoy: [nombre, primer día, último día] */
const quetoca=f=>{const y=f.getFullYear(),h=dia(y,f.getMonth()+1,f.getDate()),p=pascua(y);
 const c=[["navidad",dia(y,12,1),dia(y,12,31)],["navidad",dia(y,1,1),dia(y,1,6)],["valentin",dia(y,2,14)],["santjordi",dia(y,4,23)],["diagato",dia(y,8,8)],["lazorosa",dia(y,10,19)],["halloween",dia(y,10,31)],
  ["pascua",p-7,p+1]].find(([,a,b=a])=>h>=a&&h<=b);return c?c[0]:""};
const pedido=new URLSearchParams(location.search).get("otto"),CONJUNTO=Object.hasOwn(ARMARIO,pedido||"")?pedido:quetoca(new Date());
const ROPA=ARMARIO[CONJUNTO]||[];
const ROPASVG=ROPA.map(([d,c,w])=>`<path d="${d}" style="${w?`fill:none;stroke:${c};stroke-width:${w};stroke-linejoin:round`:`fill:${c}`}"/>`).join("");
const vistete=s=>s.replace("</svg>",ROPASVG+"</svg>");
if(ROPA.length){document.documentElement.classList.add("vestido");
 document.querySelectorAll(".otto-teaser svg.salta").forEach(s=>s.insertAdjacentHTML("beforeend",ROPASVG))}

/* ---------- Otto se asoma de vez en cuando y dice «¡pruuup!» ---------- */
let audioCtx=null,tocado=false;
["pointerdown","keydown","touchstart"].forEach(t=>addEventListener(t,()=>{tocado=true},{once:true,passive:true}));
function pruuup(){
 if(!tocado)return;
 try{
  audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();
  const a=audioCtx,t=a.currentTime+.02,dur=.42;
  if(a.state==="suspended")a.resume();
  const sal=a.createGain();sal.gain.value=0;sal.connect(a.destination);
  sal.gain.setValueAtTime(0,t);sal.gain.linearRampToValueAtTime(.16,t+.03);
  sal.gain.setValueAtTime(.16,t+dur-.1);sal.gain.exponentialRampToValueAtTime(.001,t+dur);
  /* «prrr»: el volumen tiembla rápido como un ronroneo corto */
  const trino=a.createGain();trino.gain.value=.6;trino.connect(sal);
  const lfo=a.createOscillator(),prof=a.createGain();lfo.frequency.value=34;prof.gain.value=.4;
  lfo.connect(prof);prof.connect(trino.gain);
  /* «…uuup»: el tono sube al final, como una pregunta */
  const f=a.createOscillator(),f2=a.createOscillator(),g2=a.createGain();
  f.type="triangle";f2.type="sine";g2.gain.value=.25;
  [[f,1],[f2,2]].forEach(([o,k])=>{const q=o.frequency;q.setValueAtTime(430*k,t);q.linearRampToValueAtTime(520*k,t+.22);q.exponentialRampToValueAtTime(980*k,t+dur)});
  f.connect(trino);f2.connect(g2);g2.connect(trino);
  prof.gain.setValueAtTime(.4,t+.22);prof.gain.linearRampToValueAtTime(0,t+.3);
  [f,f2,lfo].forEach(o=>{o.start(t);o.stop(t+dur+.05)});
 }catch(e){}
}
const OTTO_CUERPO=vistete('<svg viewBox="0 0 34 28"><path class="cola" d="M8.5 25.5c-5.5.5-8-4.5-4.5-8.5"/><path d="M9 27c-2.6 0-3.6-2.4-2.6-5.6C7.6 17 11 13.6 15.5 13.6H19c3.3 0 5.6 2.3 5.6 5.6V27z"/><path d="M16.6 9.2 17.2 2l4.3 4.4h2.2L28 2l.6 7.2c.9 1.1 1.4 2.5 1.4 4 0 3.9-3.2 6.4-6.8 6.4s-6.8-2.5-6.8-6.4c0-1.5.4-2.9 1.2-4z"/><circle class="ojo" cx="20.6" cy="12.4" r=".95"/><circle class="ojo" cx="25.8" cy="12.4" r=".95"/></svg>');
const OTTO_CARA=vistete('<svg viewBox="15 0 16 21"><path d="M16.6 9.2 17.2 2l4.3 4.4h2.2L28 2l.6 7.2c.9 1.1 1.4 2.5 1.4 4 0 3.9-3.2 6.4-6.8 6.4s-6.8-2.5-6.8-6.4c0-1.5.4-2.9 1.2-4z"/><path d="M15 15h16v6H15z"/><circle class="ojo" cx="20.6" cy="12.4" r=".95"/><circle class="ojo" cx="25.8" cy="12.4" r=".95"/><path class="nariz" d="M22.6 14.4h1.6l-.8.9z"/></svg>');
const FRASES=["¡Pruuup!","¡Pruuup! 🐾","¿Pruuup?","¡Mrrrp!","¡Pruuup! ¿Me adoptas?","¡Pruuup! ¿Has visto mi lata?"];
function visitas(){
 if(document.body.dataset.pagina==="juega.html")return;
 let veces=0,fuera=null,prox=null,charla=[],aqui=false,llamado=false;
 const otto=document.createElement("div");otto.className="otto-visita";otto.setAttribute("aria-hidden","true");
 otto.innerHTML='<span class="bocadillo"></span><span class="otto-dibujo"></span>';
 const boton=document.createElement("button");boton.type="button";boton.className="llama-otto";
 boton.innerHTML=`<span class="cara" aria-hidden="true">${OTTO_CARA}</span><span class="txt">Llamar a Otto</span>`;
 document.body.append(otto,boton);
 const dibujo=otto.querySelector(".otto-dibujo"),boca=otto.querySelector(".bocadillo"),txt=boton.querySelector(".txt");
 const dice=(f)=>{boca.textContent=f||FRASES[Math.floor(Math.random()*FRASES.length)];boca.classList.remove("ve");void boca.offsetWidth;boca.classList.add("ve");pruuup()};
 const brinca=()=>{otto.classList.add("brinca");setTimeout(()=>otto.classList.remove("brinca"),500)};
 const limpia=()=>{clearTimeout(fuera);charla.forEach(clearTimeout);charla=[]};
 const vete=()=>{limpia();otto.classList.add("vete");
  setTimeout(()=>{otto.className="otto-visita";otto.removeAttribute("style");boca.classList.remove("ve");aqui=false;boton.classList.remove("esta");txt.textContent="Llamar a Otto";programa()},700)};
 otto.addEventListener("click",()=>{if(!aqui||otto.classList.contains("vete"))return;dice();brinca();clearTimeout(fuera);fuera=setTimeout(vete,2600)});
 const tipos={
  /* asoma la cabeza por abajo (en el móvil, por detrás de la barra de menú) */
  abajo(){dibujo.innerHTML=OTTO_CARA;const w=innerWidth;otto.classList.add("abajo");otto.style.left=Math.round(Math.min(w-190,Math.max(130,w*(.2+Math.random()*.6))))+"px";return 7500},
  /* asoma de lado, desde el borde derecho o izquierdo */
  lado(){dibujo.innerHTML=OTTO_CARA;otto.classList.add("lado",Math.random()<.5?"izq":"der");otto.style.top=Math.round(innerHeight*(.3+Math.random()*.3))+"px";return 7500},
  /* cruza la pantalla trotando, se para a saludar y sigue */
  cruza(){dibujo.innerHTML=OTTO_CUERPO;otto.classList.add("cruza",Math.random()<.5?"izq":"der");return 11000}
 };
 const aparece=(porBoton)=>{
  if(aqui)return;
  if(!porBoton&&(document.hidden||document.querySelector("dialog[open]"))){programa(15000);return}
  clearTimeout(prox);aqui=true;
  const lista=reduce||porBoton?["abajo","lado"]:Object.keys(tipos),tipo=lista[Math.floor(Math.random()*lista.length)];
  const dura=tipos[tipo]();if(!porBoton)veces++;
  otto.setAttribute("aria-hidden","false");boton.classList.add("esta");txt.textContent="¡Hola, Otto!";
  requestAnimationFrame(()=>otto.classList.add("sale"));
  if(porBoton){charla.push(setTimeout(()=>dice("¡Pruuup! ¿Me llamabas?"),700),setTimeout(dice,4300))}
  else{charla.push(setTimeout(dice,tipo==="cruza"?4600:900));if(tipo!=="cruza")charla.push(setTimeout(dice,4200))}
  fuera=setTimeout(vete,dura);
 };
 boton.addEventListener("click",()=>{tocado=true;
  if(aqui&&!otto.classList.contains("vete")){limpia();dice();brinca();fuera=setTimeout(vete,4500);return}
  if(!aqui)aparece(true);
 });
 const programa=(ms)=>{clearTimeout(prox);if(veces>=4)return;prox=setTimeout(()=>aparece(false),ms||(veces?45000+Math.random()*30000:15000))};
 programa();
}

/* ---------- contacto ---------- */
const RED=[["Instagram",C.instagram,"radial-gradient(circle at 30% 107%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285AEB 90%)",'<rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="#fff" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.25" fill="#fff"/>'],
 ["Facebook",C.facebook,"#1877F2",'<path d="M14 8V6.5c0-.7.5-1 1-1h2V2h-3c-3 0-4 2-4 4.5V8H8v3.5h2V22h4V11.5h3l.5-3.5z"/>'],
 ["WhatsApp",wa("¡Hola Els Mishus!"),"#25D366",'<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.2-.8-2.7-1.1-4.4-3.8-4.5-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.3.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.1 1.2z"/>']];
const redes=()=>RED.map(([n,u,c,p])=>`<a href="${esc(u)}" target="_blank" rel="noopener" aria-label="${n}" style="background:${c}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg></a>`).join("");
const formulario=()=>`<form class="contacto" novalidate>
 <label>Nombre<input name="n" autocomplete="name"></label><label>Email<input name="e" type="email" autocomplete="email"></label>
 <label>Teléfono<input name="t" type="tel" autocomplete="tel"></label><label>Cuéntanos<textarea name="m"></textarea></label>
 <div class="envios"><button class="btn" type="submit" data-via="wa">Enviar por WhatsApp</button><button class="btn borde" type="submit" data-via="mail">Enviar por correo</button></div><p class="nota" role="status"></p></form>`;
document.addEventListener("submit",e=>{const f=e.target;if(!f.classList.contains("contacto"))return;e.preventDefault();
 const v=k=>f.elements[k].value.trim(),via=e.submitter?.dataset.via||"wa",n=f.querySelector(".nota");
 if(!v("n")||!v("m")){n.textContent="Escribe tu nombre y tu mensaje.";return}
 const texto=`Hola, soy ${v("n")}.\n${v("m")}\n\n${[v("e"),v("t")].filter(Boolean).join(" · ")}`;
 if(via==="wa")window.open(wa(texto),"_blank","noopener");else location.href=mail("Mensaje desde la web",texto);
 n.textContent="Se ha abierto "+(via==="wa"?"WhatsApp":"tu correo")+" con el mensaje listo: solo falta enviarlo.";
});
document.addEventListener("click",async e=>{const b=e.target.closest("[data-copia-iban]");if(!b)return;try{await navigator.clipboard.writeText(C.iban.replace(/\s/g,""));b.textContent="¡IBAN copiado!"}catch(x){b.textContent=C.iban}});
document.addEventListener("click",async e=>{const b=e.target.closest("[data-comparte]");if(!b)return;const url=location.href.split("#")[0].replace(/[^/]*$/,"");
 if(navigator.share){try{await navigator.share({title:"Els Mishus",text:"Gatos rescatados buscando familia",url})}catch(x){}}else{try{await navigator.clipboard.writeText(url);b.textContent="¡Enlace copiado!"}catch(x){}}});

/* ---------- cabecera, barra móvil, contacto y pie ---------- */
const MENU=[["index.html","Inicio","Inicio","inicio"],["acerca-de.html","Acerca de","Nosotros","nosotros"],["en-adopcion.html","En adopción","Adopta","gato"],["casa-de-acogida.html","Casa de acogida","Acoge","casa"],["colabora.html","Colabora","Ayuda","ayuda"],["tienda.html","Tienda solidaria","Tienda","tienda"],["blog.html","Blog","Blog","blog"]];
/* inclinación suave hacia el ratón en las tarjetas de «Así trabajamos» */
function inclina(){if(reduce||!matchMedia("(hover:hover)").matches)return;
 $$("[data-tilt] .paso,[data-tilt] .ayuda").forEach(c=>{if(c.dataset.inc)return;c.dataset.inc=1;c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  c.style.setProperty("--ry",(x*10).toFixed(2)+"deg");c.style.setProperty("--rx",(-y*10).toFixed(2)+"deg")});
  c.addEventListener("pointerleave",()=>{c.style.removeProperty("--rx");c.style.removeProperty("--ry")})});}
function marco(){
 const aqui=document.body.dataset.pagina||"index.html",cur=u=>u===aqui?' aria-current="page"':"";
 document.body.insertAdjacentHTML("afterbegin",`<a href="#principal" class="btn salta">Saltar al contenido</a>
 <header class="cabecera"><div class="wrap"><a class="logo" href="index.html"><img src="img/logo-oscuro.png" alt="Els Mishus, inicio" width="120" height="44"></a>
 <nav class="menu-alto" aria-label="Principal"><ul>${MENU.map(([u,t])=>`<li><a href="${u}"${cur(u)}>${t}</a></li>`).join("")}</ul></nav>
 <a class="btn borde cta-alto" href="#contacto" style="min-height:42px;padding:8px 18px">Contáctanos</a></div></header>`);
 document.querySelector("main")?.setAttribute("id","principal");
 document.body.insertAdjacentHTML("beforeend",`<section id="contacto" class="contactar"><div class="wrap"><div data-r>${formulario()}</div>
 <div data-r><span class="antetitulo"><svg viewBox="0 0 24 24">${HUELLA}</svg>Hablemos</span><h2>Contáctanos</h2><p style="margin-top:14px;font-size:1.1rem"><a href="${esc(mail("Información gatuna"))}">${esc(C.email)}</a><br><a href="${esc(wa("¡Hola Els Mishus!"))}" target="_blank" rel="noopener">${esc(C.telefono)}</a></p>
 <p class="nota" style="margin-top:12px">Somos pocas manos y muchos gatos: si tardamos en contestar es que alguien estaba exigiendo su lata. ¡Respondemos seguro!</p><div class="redes">${redes()}</div></div></div></section>
 <footer><img src="img/logo-claro.png" alt="Els Mishus" width="126" height="46"><div>© Els Mishus · Rescate y adopción de gatos</div><div><a href="agradecimientos.html">Empresas solidarias</a> · <a href="juega.html">🐾 Juega con Otto</a></div><div id="actualizado"></div></footer>
 <nav class="menu-bajo" aria-label="Principal (móvil)"><ul>${MENU.map(([u,,c,i])=>`<li><a href="${u}"${cur(u)}>${svg(i)}${c}</a></li>`).join("")}</ul></nav>`);
 liquido($(".menu-alto"),"gotaAlta");gatito($(".menu-alto"));liquido($(".menu-bajo"),"gotaBaja");
 huellas();revela();inclina();visitas();
}
function carga(listo){
 fetch("data.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{D={enAdopcion:[],adoptados:[],...d};
  const a=$("#actualizado");if(a&&D.actualizado){const x=new Date(D.actualizado);if(!isNaN(x))a.textContent="Gatos actualizados el "+x.toLocaleDateString("es-ES",{day:"numeric",month:"long",year:"numeric"})}
  listo(D);revela();
  if(/^#[\w-]+$/.test(location.hash)){const h=document.querySelector(location.hash);if(h)requestAnimationFrame(()=>h.scrollIntoView())}}).catch(()=>{$$("[data-rejilla]").forEach(el=>el.innerHTML='<div class="vacio">No se han podido cargar los gatos. Vuelve a intentarlo en un momento.</div>');revela()});
}
return {inclina,marco,C,HISTORIAS,esc,foto,wa,mail,img,svg,HUELLA,ROPA,quetoca,rejilla,filtros,abre,cifras,felices,conFoto,comparador,redes,carga,revela,get D(){return D}};
})();
