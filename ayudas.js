/* Tarjetas de «Formas de ayudar», compartidas por Inicio y Colabora */
EM.ayudas=(el,conAcogida)=>{
 const E=EM,C=E.C,esc=E.esc,en=(u,t,cls="btn")=>`<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
 const ico=p=>`<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`;
 const T=[
  [ico('<circle class="rel" cx="30" cy="18" r="10"/><rect x="6" y="16" width="30" height="20" rx="5"/><path d="M6 23h30M12 30h6"/>'),"Donación por transferencia",
   `Para las facturas del veterinario, que son las únicas que no ronronean.<span class="iban">${esc(C.banco)}<br>${esc(C.iban)}</span>`,
   '<button class="btn" data-copia-iban>Copiar IBAN</button>'],
  [ico('<circle class="rel" cx="32" cy="16" r="9"/><path d="M5 9h5l4 20h22l4-14H13"/><circle cx="17" cy="37" r="3"/><circle cx="33" cy="37" r="3"/>'),"Lista de Amazon",
   "Pienso, arena, mantas… Elige algo de nuestra lista y llega directo al refugio. Los gatos no saben dar las gracias por escrito, pero lo intentan.",en(C.amazon,"Ver la lista")],
  [ico('<circle class="rel" cx="18" cy="18" r="10"/><path d="M24 40s-13-7.5-13-17a7 7 0 0 1 13-3.5A7 7 0 0 1 37 23c0 9.5-13 17-13 17z"/><path d="M20 24h8M24 20v8"/>'),"Teaming · Socios",
   "1 € al mes. Menos que un café, y aquí no se enfría. Plataforma segura y desgrava en la renta.",en(C.teaming,"Hacerme socio")],
  [ico('<circle class="rel" cx="32" cy="16" r="9"/><path d="M6 28c5-2 9 0 13 3h9a3 3 0 0 0 0-6h-6"/><path d="M6 37c11 5 21 4 34-8a3 3 0 0 0-4-4l-9 7"/><circle cx="31" cy="14" r="5"/>'),"Voluntariado",
   "Transporte, fotos, mercadillos, limpieza de areneros… Aquí siempre faltan manos (patas nos sobran).",en(E.wa("¡Hola! Me gustaría ser voluntaria/o en Els Mishus."),"Quiero ayudar")],
  [ico('<circle class="rel" cx="16" cy="30" r="10"/><circle cx="12" cy="24" r="5"/><circle cx="34" cy="12" r="5"/><circle cx="34" cy="36" r="5"/><path d="m16.5 22 13-7.5M16.5 26l13 7.5"/>'),"Difusión",
   "Comparte nuestros gatos: a lo mejor su familia está entre tus contactos. Cuesta un clic y puede cambiar una vida.",
   `<div class="difunde"><button class="btn" data-comparte>Compartir la web</button>${en(C.instagram,"Instagram","btn borde")}</div>`]
 ];
 T.push([ico('<circle class="rel" cx="32" cy="18" r="9"/><path d="M8 16h32l-2.5 22a2 2 0 0 1-2 1.8h-23a2 2 0 0 1-2-1.8z"/><path d="M17 16v-3a7 7 0 0 1 14 0v3"/>'),"Tienda solidaria",
   "Llévate algo bonito y ayuda a la vez: todo lo que se vende en nuestra tienda va directo a los gatos.",'<a class="btn" href="tienda.html">Ir a la tienda</a>']);
 if(conAcogida)T.push([ico('<circle class="rel" cx="24" cy="30" r="10"/><path d="M6 22 24 7l18 15"/><path d="M11 18v23h26V18"/>'),"Casa de acogida","Presta tu casa (y tu sofá) un tiempo a un gato rescatado mientras le buscamos familia.",'<a class="btn" href="casa-de-acogida.html">Saber más</a>']);
 el.innerHTML=T.map(([i,t,p,b])=>`<div class="ayuda" data-r>${i}<h3>${t}</h3><p>${p}</p>${b}</div>`).join("");
 el.setAttribute("data-tilt","");E.revela(el);E.inclina();
};
