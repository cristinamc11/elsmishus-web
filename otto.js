/* «Salta con Otto»: minijuego de la web de Els Mishus.
   Toca la pantalla (o pulsa espacio / flecha arriba) para saltar; se puede saltar dos veces en el aire.
   Esquiva pepinos y aspiradoras y recoge latas. Todo en un canvas, sin librerías. */
EM.otto=(caja)=>{
"use strict";
const E=EM,esc=E.esc;
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
caja.innerHTML=`<div class="otto-zona"><div class="juego">
 <canvas aria-label="Juego: Otto corre y salta. Toca o pulsa espacio para saltar." role="img"></canvas>
 <div class="marcador" aria-live="polite"><span>🥫 <b id="oLatas">0</b></span><span><b id="oPuntos">0</b> pts</span><span class="mejor">Récord <b id="oMejor">0</b></span></div>
 <div class="capa" id="oCapa"></div>
</div><aside class="ranking" id="oRanking" aria-labelledby="oRkTit" hidden></aside></div>`;
const cv=caja.querySelector("canvas"),cx=cv.getContext("2d"),capa=caja.querySelector("#oCapa");
const $p=caja.querySelector("#oPuntos"),$l=caja.querySelector("#oLatas"),$m=caja.querySelector("#oMejor");
const leeMejor=()=>{try{return +localStorage.getItem("ottoRecord")||0}catch(e){return 0}};
const guardaMejor=v=>{try{localStorage.setItem("ottoRecord",v)}catch(e){}};
let mejor=leeMejor();$m.textContent=mejor;
/* Récord común para todo el mundo: lo guarda un script de Google (C.recordOtto). Sin él, o sin red, se usa el de este móvil. */
const URLR=(E.C&&E.C.recordOtto)||"";
const pideRecord=pts=>{if(!URLR)return;
 fetch(URLR+"?p="+(pts|0),{cache:"no-store"}).then(r=>r.json()).then(j=>{const r=+j.record||0;
  if(r>=0){mejor=Math.max(r,pts||0);guardaMejor(mejor);$m.textContent=mejor}}).catch(()=>{})};
pideRecord(mejor);

/* Ranking con nombres. Lo guarda el mismo script; mientras el script no lo ofrezca (o sin red), el panel no aparece. */
const $r=caja.querySelector("#oRanking"),TOPE=50,VISTOS=10;
const lee=k=>{try{return localStorage.getItem(k)||""}catch(e){return ""}},guarda=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const num=n=>(+n||0).toLocaleString("es-ES",{useGrouping:"always"});
let rk=null,record=0,todos=false,miPuesto=0,mio=+lee("ottoMio")||0,mioLatas=lee("ottoMioLatas"),apuntado=+lee("ottoApuntado")||0,quien=lee("ottoId");
if(!quien){quien=Array.from({length:12},()=>"abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random()*32)]).join("");guarda("ottoId",quien)}
const cabe=pts=>!!rk&&pts>0&&pts>apuntado&&(rk.length<TOPE||pts>rk[rk.length-1].p);
function recibe(j){if(!j||!Array.isArray(j.ranking))return false;rk=j.ranking;record=+j.record||0;pintaRanking();return true}
/* las latas son las de esa misma partida; las apuntadas antes de guardarlas no las tienen */
const latasDe=x=>x.l>=0?`<em role="img" aria-label="${num(x.l)} ${x.l===1?"lata":"latas"}">🥫 ${num(x.l)}</em>`:`<em role="img" aria-label="latas sin datos">🥫 –</em>`;
function pintaRanking(){
 const conLatas=rk.some(x=>x.l>=0),suelto=record>(rk[0]?rk[0].p:0),lista=todos?rk:rk.slice(0,VISTOS);
 $r.innerHTML=`<h2 id="oRkTit">🏆 Ranking</h2>
 ${suelto?`<p class="rk-suelto">Récord a batir: <b>${num(record)}</b></p>`:""}
 ${rk.length?`<ol>${lista.map((x,i)=>`<li${i+1===miPuesto?' class="yo"':""}><i>${i+1}</i><span>${esc(x.n)}</span>${conLatas?latasDe(x):""}<b>${num(x.p)}</b></li>`).join("")}</ol>`:`<p class="rk-vacio">Todavía no hay nadie. ¡Juega y estrena el ranking!</p>`}
 ${rk.length>VISTOS?`<button class="btn borde" data-todos>${todos?"Ver solo los 10 primeros":"Ver los "+rk.length}</button>`:""}
 ${cabe(mio)&&estado!=="fin"?`<button class="btn" data-mio>Apuntar mis ${num(mio)} puntos</button>`:""}`;
 if($r.hidden){$r.hidden=false;medida();if(estado!=="jugando")pinta(0)}
 const t=$r.querySelector("[data-todos]"),m=$r.querySelector("[data-mio]");
 if(t)t.onclick=()=>{todos=!todos;pintaRanking();$r.querySelector("[data-todos]").focus()};
 if(m)m.onclick=()=>{if(estado==="jugando")return;pideNombre(mio,mioLatas);caja.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"})};
}
function pideNombre(pts,lat){
 escribiendo=true;capa.hidden=false;
 capa.innerHTML=`<form class="tarjeta-fin rk-form"><h3>${num(pts)} puntos${lat===""?"":" · 🥫 "+num(lat)}</h3>
  <label for="oNombre">Tu nombre o mote</label><input id="oNombre" maxlength="16" autocomplete="nickname" enterkeyhint="done" required>
  <p class="nota" role="status">Saldrá en el ranking público de la web. Mejor sin apellidos.</p>
  <div class="envios"><button class="btn">Guardar</button><button type="button" class="btn borde" data-no>Ahora no</button></div></form>`;
 const f=capa.querySelector("form"),i=f.querySelector("input"),nota=f.querySelector(".nota"),b=f.querySelector(".btn");
 i.value=lee("ottoNombre");i.focus({preventScroll:true});
 f.querySelector("[data-no]").onclick=()=>{escribiendo=false;inicio()};
 f.onsubmit=async e=>{e.preventDefault();const nombre=i.value.trim();if(!nombre||b.disabled)return;
  b.disabled=true;nota.textContent="Guardando…";let j=null;
  const ab=new AbortController(),tm=setTimeout(()=>ab.abort(),15000);
  /* text/plain: así el navegador no pregunta antes al script, que no sabría contestar */
  try{j=await(await fetch(URLR,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({nombre,puntos:pts,latas:lat===""?undefined:+lat,id:quien}),signal:ab.signal})).json()}catch(x){}
  clearTimeout(tm);b.disabled=false;
  if(j&&j.error==="nombre"){nota.textContent="Ese nombre no se puede usar. Prueba con otro.";i.focus();return}
  if(!j||!Array.isArray(j.ranking)){nota.textContent="No se ha podido guardar. Vuelve a intentarlo.";return}
  apuntado=pts;guarda("ottoApuntado",pts);guarda("ottoNombre",nombre);miPuesto=+j.puesto||0;if(miPuesto>VISTOS)todos=true;
  mejor=Math.max(+j.record||0,pts);guardaMejor(mejor);$m.textContent=mejor;
  escribiendo=false;estado="inicio";recibe(j);
  inicio(miPuesto?`¡Estás en el puesto ${miPuesto}!`:"¡Guardado!",miPuesto?"Otto está orgullosísimo. ¿Subimos un poco más?":"Esta vez no has entrado entre los 50 mejores. ¡A por otra!");
 };
}

/* Otto dibujado con las mismas formas que el gatito del menú */
const P={cuerpo:new Path2D("M9 27c-2.6 0-3.6-2.4-2.6-5.6C7.6 17 11 13.6 15.5 13.6H19c3.3 0 5.6 2.3 5.6 5.6V27z"),
 cabeza:new Path2D("M16.6 9.2 17.2 2l4.3 4.4h2.2L28 2l.6 7.2c.9 1.1 1.4 2.5 1.4 4 0 3.9-3.2 6.4-6.8 6.4s-6.8-2.5-6.8-6.4c0-1.5.4-2.9 1.2-4z")};
const ROPA=(E.ROPA||[]).map(([d,c,w])=>[new Path2D(d),c,w]);
const TINTA="#474747",ARENA="#D4C2B1",ARENA2="#E9DDD0",CREMA="#FBF7F2",TIERRA="#7A5C43";

let W=0,H=0,suelo=0,dpr=1;
function medida(){const r=cv.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);suelo=H-46}
medida();addEventListener("resize",()=>{medida();if(estado!=="jugando")pinta(0)});

const ESC=1.7,OW=34*ESC,OH=28*ESC,OX=()=>Math.max(40,W*.12);
let escribiendo=false,estado="inicio",y=0,vy=0,saltos=0,vel=0,dist=0,latas=0,t=0,obs=[],items=[],nubes=[],sig=0,sigLata=0,polvo=[],ultimo=0,frase="";
const FRASES=["¡Un pepino! El enemigo natural de Otto.","Otto y las aspiradoras no se hablan.","Otto dice que ha sido culpa del suelo.","Nueve vidas… pero esta partida solo tenía una.","Otto pide la revancha (y una lata)."];

function reinicia(){y=0;vy=0;saltos=0;vel=W<600?250:300;dist=0;latas=0;t=0;obs=[];items=[];polvo=[];sig=1.1;sigLata=.8;
 nubes=Array.from({length:4},(_,i)=>({x:i*W/3+Math.random()*80,y:20+Math.random()*(H*.3),s:.6+Math.random()*.6}))}
reinicia();

function salta(){
 if(estado==="inicio"||estado==="fin"){empieza();return}
 if(saltos<2){vy=saltos?-640:-760;saltos++;for(let i=0;i<6;i++)polvo.push({x:OX()+OW*.3,y:suelo,vx:-60-Math.random()*80,vy:-Math.random()*90,v:.5})}
}
function empieza(){reinicia();estado="jugando";capa.hidden=true;ultimo=performance.now();requestAnimationFrame(bucle)}
function acaba(){
 estado="fin";const pts=puntos();frase=FRASES[Math.floor(Math.random()*FRASES.length)];
 const nuevo=pts>mejor;if(nuevo){mejor=pts;guardaMejor(pts);$m.textContent=pts}
 if(nuevo)pideRecord(pts);
 if(pts>mio){mio=pts;mioLatas=String(latas);guarda("ottoMio",pts);guarda("ottoMioLatas",mioLatas)}
 const entra=cabe(pts);
 capa.hidden=false;
 capa.innerHTML=`<div class="tarjeta-fin"><h3>${nuevo?"¡Nuevo récord!":"¡Uy!"}</h3>${entra?"":`<p>${esc(frase)}</p>`}
  <p class="total"><b>${pts}</b> puntos · ${latas} ${latas===1?"lata":"latas"}</p>
  ${entra?`<button class="btn rk-pon" data-nombre>🏆 Poner mi nombre</button>`:""}
  <div class="envios"><button class="btn${entra?" borde":""}" data-otra>Otra vez</button><a class="btn claro" href="en-adopcion.html">Conoce a los gatos de verdad</a><button class="btn borde" data-reto>Reta a un amigo</button></div></div>`;
 if(entra)capa.querySelector("[data-nombre]").onclick=e=>{e.stopPropagation();pideNombre(pts,String(latas))};
 capa.querySelector("[data-otra]").onclick=e=>{e.stopPropagation();empieza()};
 capa.querySelector("[data-reto]").onclick=async e=>{e.stopPropagation();const url=location.href.split("#")[0];const txt=`He hecho ${pts} puntos saltando con Otto 🐾 ¿Me superas? Y de paso conoce a los gatos de Els Mishus que buscan casa.`;
  if(navigator.share){try{await navigator.share({title:"Salta con Otto",text:txt,url})}catch(x){}}else{try{await navigator.clipboard.writeText(txt+" "+url);e.target.textContent="¡Copiado!"}catch(x){}}};
}
const puntos=()=>Math.floor(dist/12)+latas*5;

function bucle(ahora){
 if(estado!=="jugando")return;
 const dt=Math.min(.033,(ahora-ultimo)/1000);ultimo=ahora;
 if(!document.hidden)paso(dt);
 pinta(dt);
 requestAnimationFrame(bucle);
}
function paso(dt){
 t+=dt;vel=Math.min(W<600?560:680,vel+9*dt);dist+=vel*dt;
 vy+=2300*dt;y+=vy*dt;if(y>0){y=0;vy=0;saltos=0}
 sig-=dt;if(sig<=0){const asp=Math.random()<.35&&t>6;obs.push(asp?{x:W+20,w:38,h:40,tipo:"asp"}:{x:W+20,w:44,h:17,tipo:"pep"});sig=Math.max(.75,1.6-t*.02)+Math.random()*.9}
 sigLata-=dt;if(sigLata<=0){items.push({x:W+20,y:suelo-40-Math.random()*110,cogida:0});sigLata=1+Math.random()*1.6}
 obs.forEach(o=>o.x-=vel*dt);items.forEach(i=>i.x-=vel*dt);obs=obs.filter(o=>o.x>-60);items=items.filter(i=>i.x>-40&&i.cogida<1);
 nubes.forEach(n=>{n.x-=vel*.08*n.s*dt;if(n.x<-120)n.x=W+40});
 polvo.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.v-=dt});polvo=polvo.filter(p=>p.v>0);
 const ox=OX(),oy=suelo-OH+y,hx=ox+OW*.22,hw=OW*.62,hy=oy+OH*.25,hh=OH*.72;
 for(const o of obs){const top=suelo-o.h;if(hx<o.x+o.w-6&&hx+hw>o.x+6&&hy+hh>top+4){acaba();return}}
 for(const i of items){if(!i.cogida&&hx<i.x+16&&hx+hw>i.x-16&&hy<i.y+16&&hy+hh>i.y-16){i.cogida=.01;latas++}}
 items.forEach(i=>{if(i.cogida)i.cogida+=dt*4});
 $p.textContent=puntos();$l.textContent=latas;
}

function rr(x,y,w,h,r){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h)}
function pinta(){
 cx.clearRect(0,0,W,H);
 /* cielo y colinas */
 cx.fillStyle=CREMA;cx.fillRect(0,0,W,H);
 cx.fillStyle="#fff";nubes.forEach(n=>{cx.globalAlpha=.9;cx.beginPath();cx.ellipse(n.x,n.y,34*n.s,12*n.s,0,0,7);cx.ellipse(n.x+22*n.s,n.y-6*n.s,22*n.s,12*n.s,0,0,7);cx.fill();cx.globalAlpha=1});
 const off=(dist*.15)%400;cx.fillStyle=ARENA2;cx.beginPath();cx.moveTo(0,suelo);
 for(let x=-off;x<W+400;x+=200){cx.quadraticCurveTo(x+100,suelo-70,x+200,suelo)}cx.lineTo(W,H);cx.lineTo(0,H);cx.fill();
 cx.fillStyle=ARENA;cx.fillRect(0,suelo,W,H-suelo);
 cx.fillStyle="rgba(122,92,67,.25)";const o2=dist%40;for(let x=-o2;x<W;x+=40)cx.fillRect(x,suelo+14,16,3);
 /* latas */
 items.forEach(i=>{const s=1+i.cogida*.6;cx.save();cx.globalAlpha=Math.max(0,1-i.cogida);cx.translate(i.x,i.y-i.cogida*30);cx.scale(s,s);
  cx.fillStyle=TIERRA;rr(-11,-9,22,18,5);cx.fill();cx.fillStyle=ARENA2;rr(-11,-3,22,6,2);cx.fill();
  cx.fillStyle="#fff";cx.beginPath();cx.ellipse(0,-9,11,3,0,0,7);cx.fill();cx.restore()});
 /* obstáculos */
 obs.forEach(o=>{const top=suelo-o.h;
  if(o.tipo==="pep"){cx.fillStyle="#6E8B4E";rr(o.x,top,o.w,o.h,9);cx.fill();cx.fillStyle="#86A563";for(let k=0;k<4;k++){cx.beginPath();cx.arc(o.x+8+k*9,top+5,1.6,0,7);cx.fill()}}
  else{cx.fillStyle="#8a8a8a";rr(o.x,top+8,o.w,o.h-14,8);cx.fill();cx.fillStyle=TINTA;rr(o.x+4,top,o.w-8,12,6);cx.fill();
   cx.beginPath();cx.arc(o.x+9,suelo-4,5,0,7);cx.arc(o.x+o.w-9,suelo-4,5,0,7);cx.fill();
   cx.strokeStyle=TINTA;cx.lineWidth=3;cx.lineCap="round";cx.beginPath();cx.moveTo(o.x+o.w-6,top+6);cx.lineTo(o.x+o.w+6,top-18);cx.stroke()}});
 /* polvo */
 cx.fillStyle="rgba(122,92,67,.35)";polvo.forEach(p=>{cx.beginPath();cx.arc(p.x,p.y,3*p.v*2,0,7);cx.fill()});
 /* Otto */
 const ox=OX(),oy=suelo-OH+y,corre=estado==="jugando"&&y===0&&!reduce;
 const bote=corre?Math.abs(Math.sin(t*14))*3:0,inc=y<0?Math.max(-.25,Math.min(.25,vy/2600)):0;
 cx.fillStyle="rgba(71,60,50,.18)";cx.beginPath();cx.ellipse(ox+OW*.5,suelo+2,OW*.38*(1+y/300),4,0,0,7);cx.fill();
 cx.save();cx.translate(ox+OW/2,oy+OH-bote);cx.rotate(inc);cx.translate(-OW/2,-OH);cx.scale(ESC,ESC);
 cx.fillStyle=TINTA;cx.fill(P.cuerpo);cx.fill(P.cabeza);
 cx.strokeStyle=TINTA;cx.lineWidth=2.4;cx.lineCap="round";cx.beginPath();const cola=Math.sin(t*10)*2.5;cx.moveTo(8.5,25.5);cx.quadraticCurveTo(0,26+cola,3.5,17+cola);cx.stroke();
 if(corre){cx.lineWidth=2.2;const f=Math.sin(t*28)*2.4;cx.beginPath();cx.moveTo(11,26.5);cx.lineTo(11+f,28.5);cx.moveTo(21,26.5);cx.lineTo(21-f,28.5);cx.stroke()}
 cx.fillStyle=CREMA;cx.beginPath();cx.arc(20.6,12.4,1,0,7);cx.arc(25.8,12.4,1,0,7);cx.fill();
 cx.lineCap="butt";cx.lineJoin="round";ROPA.forEach(([f,c,w])=>{if(w){cx.strokeStyle=c;cx.lineWidth=w;cx.stroke(f)}else{cx.fillStyle=c;cx.fill(f)}});
 cx.restore();
}

/* controles: toque, clic y teclado */
cv.addEventListener("pointerdown",e=>{e.preventDefault();salta()});
capa.addEventListener("pointerdown",e=>{if(escribiendo)return;if(e.target===capa||e.target.closest("[data-empieza]")||(estado==="inicio"&&!e.target.closest("a,button"))){e.preventDefault();salta()}});
addEventListener("keydown",e=>{if(!escribiendo&&(e.code==="Space"||e.code==="ArrowUp")&&caja.getBoundingClientRect().top<innerHeight&&caja.getBoundingClientRect().bottom>0&&!e.target.closest("input,textarea,button,a")){e.preventDefault();salta()}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&estado==="jugando")ultimo=performance.now()});

function inicio(tit="¡Hola, soy Otto!",txt="Ayúdame a correr sin chocar con pepinos ni aspiradoras (¡me dan pánico!) y recoge todas las latas que puedas."){
estado="inicio";capa.hidden=false;
capa.innerHTML=`<div class="tarjeta-fin"><h3>${esc(tit)}</h3><p>${esc(txt)}</p>
 <p class="nota">Toca la pantalla o pulsa espacio para saltar. ¡Puedes saltar dos veces en el aire!</p><button class="btn" data-empieza>¡A jugar!</button></div>`;
}
inicio();
pinta(0);
if(URLR)fetch(URLR+"?ranking=1",{cache:"no-store"}).then(r=>r.json()).then(recibe).catch(()=>{});
};
