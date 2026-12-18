/* Productos de la tienda solidaria.
   Para añadir uno: copia una línea y rellena nombre, precio, foto (en img/tienda/) y el enlace al anuncio de Wallapop.
   Pon vendido:true cuando se venda para que salga marcado. */
EM.PRODUCTOS=[
 // {nombre:"Tote bag Els Mishus", precio:"12 €", foto:"img/tienda/tote.jpg", enlace:"https://es.wallapop.com/item/...", vendido:false},
];
EM.tienda=el=>{
 const E=EM,esc=E.esc,P=E.PRODUCTOS.filter(p=>p&&p.nombre);
 const perfil=E.C.wallapop?`<a class="btn" href="${esc(E.C.wallapop)}" target="_blank" rel="noopener">Ver nuestro perfil de Wallapop</a>`:"";
 if(!P.length){el.innerHTML=`<div class="pronto" data-r><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 16h32l-2.5 22a2 2 0 0 1-2 1.8h-23a2 2 0 0 1-2-1.8z"/><path d="M17 16v-3a7 7 0 0 1 14 0v3"/><path d="M24 33s-5-3-5-6.4a2.6 2.6 0 0 1 5-1.2 2.6 2.6 0 0 1 5 1.2c0 3.4-5 6.4-5 6.4z"/></svg>
  <div><h2>Estamos llenando las estanterías</h2><p>Muy pronto encontrarás aquí productos solidarios. Cada compra se convierte en pienso, arena y visitas al veterinario. ¡Vuelve en unos días!</p>${perfil?`<p style="margin-top:20px">${perfil}</p>`:""}</div></div>`;E.revela(el);return}
 el.innerHTML=`<div class="productos">${P.map((p,i)=>`<a class="producto${p.vendido?" vendido":""}" data-r style="--i:${i%4}" href="${esc(p.enlace||E.C.wallapop||"#")}" target="_blank" rel="noopener"><div class="marco">${p.foto?`<img src="${esc(p.foto)}" alt="${esc(p.nombre)}" loading="lazy">`:""}</div><div class="pie"><b>${esc(p.nombre)}</b>${p.precio?`<span class="precio">${esc(p.precio)}</span>`:""}<span class="ir">${p.vendido?"Vendido":"Comprar en Wallapop →"}</span></div></a>`).join("")}</div>${perfil?`<p style="text-align:center;margin-top:36px" data-r>${perfil}</p>`:""}`;
 E.revela(el);
};
