import re,pathlib
d=pathlib.Path('/home/user/web/v3')
head=open(d/'index.html').read().split('<body')[0]
def page(fn,title,desc,body,script,extra=''):
    h=re.sub(r'<title>.*?</title>',f'<title>{title} · Els Mishus</title>',head)
    h=re.sub(r'(<meta name="description" content=")[^"]*',r'\g<1>'+desc,h)
    h=re.sub(r'(<meta property="og:title" content=")[^"]*',r'\g<1>'+title+' · Els Mishus',h)
    (d/fn).write_text(h+f'<body data-pagina="{fn}">\n<main>\n{body}\n</main>\n<script src="comun.js"></script>\n<script src="ayudas.js"></script>\n{extra}<script>\n{{\nconst E=EM,$=s=>document.querySelector(s);\ndocument.querySelectorAll("svg.hh").forEach(s=>s.innerHTML=E.HUELLA);\nE.marco();\n{script}\n}}\n</script>\n</body>\n</html>\n')
OLA='<svg class="ola" viewBox="0 0 1440 46" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 30C180 6 360 2 540 16s360 30 540 22 270-30 360-32v40H0z"/></svg>'
OLAB=OLA.replace('class="ola"','class="ola abajo"')
def cab(ante,h1,p): return f'<section class="cabpag"><div class="wrap"><span class="antetitulo" data-r><svg viewBox="0 0 24 24" class="hh"></svg>{ante}</span><h1 data-r>{h1}</h1><p data-r>{p}</p></div></section>'
idx=open(d/'index.html').read()
trabajo=re.search(r'<div class="trabajo" data-tilt>.*?</div>\n <div class="banda',idx,re.S).group(0)[:-len('\n <div class="banda')]

page('acerca-de.html','Acerca de','Quiénes somos y cómo trabajamos en Els Mishus: rescate, acogidas y método CER.',
cab('Acerca de','¿Quién hay detrás de esta <span class="subraya"><span>locura gatuna</span><svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 13C40 5 90 4 196 10"/></svg></span>?','O el lío en el que me he metido por amor a los gatos (spoiler: no me arrepiento).')+'''
<section style="padding-top:0"><div class="wrap dos arriba">
 <div class="texto">
  <p data-r>Nací (o me metí en este tinglado) por un defecto de fábrica: soy incapaz de mirar hacia otro lado cuando un gato lo necesita.</p>
  <p data-r>Cada peque que llega trae una historia a cuestas, algunas bastante feas, pero en cuanto pisan el refugio el guion cambia por completo: tocan mimos, buena comida y buscarles el mejor hogar del planeta.</p>
  <p data-r>Aquí la junta directiva la forman los gatos, exigiendo su lata a grito pelado y sin aceptar excusas. Y detrás hay una sola persona llenando barriguitas en las colonias y en el refugio, gestionando rescates, limpiando areneros a ritmo de maratón, respondiendo mensajes a deshoras (a veces tardo un poco en responder, y os pido disculpas, pero primero van los gatos) y haciendo malabarismos para llegar a todo.</p>
  <p data-r>Sí, esto es una locura. Pero cuando el gato que llegó con un hilo de vida se recupera, y el que llegó aterrorizado decide encender el motor del ronroneo, te das cuenta de que no cambiarías esta locura por nada del mundo.</p>
 </div>
 <div class="duo" data-r><img class="d1" src="img/somos-1.jpg" alt="Cristina con un gato negro en brazos, mejilla con mejilla" loading="lazy"><img class="d2" src="img/somos-2.jpg" alt="Cristina abrazando a un gato atigrado en el veterinario" loading="lazy"><span class="duo-corazon" aria-hidden="true">♥</span></div>
</div></section>
'''+OLA+'''
<section class="fondo"><div class="wrap">
 <span class="antetitulo" data-r><svg viewBox="0 0 24 24" class="hh"></svg>Cómo trabajamos</span>
 <h2 data-r style="margin-bottom:30px">Del primer rescate al último ronroneo</h2>
 '''+trabajo+'''
</div></section>
'''+OLAB+'''
<section><div class="wrap dos">
 <div class="foto-org" data-r><img src="img/inicio.jpg" alt="Gato atigrado tumbado en el suelo de casa, mirando a cámara" loading="lazy"></div>
 <div class="texto"><span class="antetitulo" data-r><svg viewBox="0 0 24 24" class="hh"></svg>Nuestra misión</span>
  <h2 data-r>Del «modo supervivencia» al «modo rey de la casa»</h2>
  <p data-r>Me dejo la piel en sacar adelante a todos los gatos que se cruzan en mi camino: se les da cobijo, atención veterinaria y se trabaja con ellos con kilos de amor y paciencia para que vuelvan a confiar.</p>
  <p data-r><a class="btn" href="colabora.html">Quiero echar una pata</a></p></div>
</div></section>''',
'E.carga(()=>{});')

page('en-adopcion.html','En adopción','Gatos rescatados en adopción. Filtra por carácter, edad o compatibilidad y conoce su ficha.',
cab('En adopción','Te están esperando','Aquí no hay gatos perfectos, hay gatos perfectos para alguien. Bigotes, ronroneos y alguna travesura incluidos. Si alguno te mira fijamente, ya sabes lo que toca.')+'''
<section style="padding-top:10px"><div class="wrap">
 <div class="filtros" id="filtros" data-r></div>
 <div class="rejilla" id="rejilla" data-rejilla></div>
</div></section>
'''+OLA+'''
<section class="fondo"><div class="wrap">
 <span class="antetitulo" data-r><svg viewBox="0 0 24 24" class="hh"></svg>Cómo adoptar</span>
 <h2 data-r>Cuatro pasos y un sofá compartido</h2>
 <p class="intro" data-r>Adoptar es para toda su vida (y la suya puede ser muy larga). Tranquilidad: no te soltamos de la pata en ningún momento. <a href="blog-pensando-en-adoptar.html">Lee todo lo que debes saber</a>.</p>
 <div class="lista-pasos" style="margin-top:34px">
  <div class="paso" data-r><span class="num">1</span><h3>Escríbenos</h3><p>Dinos quién te ha robado el corazón, o cuéntanos cómo es tu casa y te buscamos al compañero ideal.</p></div>
  <div class="paso" data-r><span class="num">2</span><h3>Nos conocemos</h3><p>Un ratito de charla por teléfono, sin compromiso. Nada de exámenes, prometido: solo queremos hacer buen match.</p></div>
  <div class="paso" data-r><span class="num">3</span><h3>Lo hacemos oficial</h3><p>Firmamos el contrato y se va a casa desparasitado, con microchip, test FeLV/FIV, vacunas y esterilizado.</p></div>
  <div class="paso" data-r><span class="num">4</span><h3>Seguimos cerca</h3><p>Nos encanta recibir fotos del nuevo rey de la casa. Y si surge cualquier duda, aquí estamos.</p></div>
 </div>
</div></section>
'''+OLAB+'''
<section id="adoptados"><div class="wrap">
 <span class="antetitulo" data-r><svg viewBox="0 0 24 24" class="hh"></svg>Finales felices</span>
 <h2 data-r>Ya están en casa</h2>
 <p class="intro" data-r>Estos son los que ya han encontrado familia y ahora duermen 16 horas al día en el mejor sitio de la casa. ¡Gracias a quienes adoptáis!</p>
 <div class="banda-cifras" data-r style="margin-top:34px"><div class="cifras" id="cifras"></div></div>
 <div class="felices todos" id="felices"></div>
</div></section>''',
'E.carga(()=>{E.filtros($("#filtros"),$("#rejilla"));E.cifras($("#cifras"));E.felices($("#felices"))});')

page('casa-de-acogida.html','Casa de acogida','Hazte casa de acogida de Els Mishus: un hogar temporal para un gato rescatado mientras encuentra familia.',
cab('Casa de acogida','¿Quieres ser casa de acogida?','Tú pones el sofá, ellos ponen los ronroneos. Un trato justo, ¿no?')+'''
<section style="padding-top:20px"><div class="wrap dos">
 <div class="foto-org" data-r id="foto"><img src="img/mision.jpg" alt="Gato rescatado" loading="lazy"></div>
 <div class="texto">
  <h2 data-r>¿Qué es una casa de acogida?</h2>
  <p data-r>Es un hogar temporal para un gato rescatado mientras espera a su familia definitiva. Algo así como un hotel de cinco estrellas… pero con más pelos en el sofá.</p>
  <p data-r>En lugar de esperar en el refugio, en tu casa encuentran un rincón seguro, tranquilo y lleno de cariño donde recuperarse, coger confianza y aprender que los humanos molan.</p>
  <p data-r>No es para siempre: tú les das cobijo un tiempo y nosotras nos encargamos de buscarles la familia ideal. ¿Lo malo? Que igual te enamoras. ¿Lo bueno? Que eso también tiene solución.</p>
  <div class="ctas" data-r><a class="btn" id="bAcoger" target="_blank" rel="noopener">Quiero ser casa de acogida</a><a class="btn borde" href="#contacto">Tengo dudas</a></div>
 </div>
</div></section>''',
'$("#bAcoger").href=E.wa("¡Hola! Me gustaría ser casa de acogida de Els Mishus.");\nE.carga(()=>{const f=E.conFoto()[6];if(f)$("#foto").innerHTML=`<img src="${E.esc(f.foto)}" alt="Gato rescatado" loading="lazy">`});')

page('colabora.html','Colabora','Ayuda a Els Mishus: donaciones, socios en Teaming, voluntariado, difusión y casas de acogida.',
cab('Colabora','¿Nos echas una pata?','Los gatos comen cada día (y lo recuerdan a grito pelado). Con tu ayuda podemos seguir cuidando del refugio y de las colonias.')+'''
<section style="padding-top:10px"><div class="wrap"><div class="ayudas" id="ayudas"></div>
</div></section>''',
'$("#ayudas").classList.add("cinco");E.ayudas($("#ayudas"),true);E.carga(()=>{});')

page('tienda.html','Tienda solidaria','Tienda solidaria de Els Mishus: compra productos y ayuda a los gatos rescatados.',
cab('Tienda solidaria','Compra bonito, <span class="subraya"><span>ayuda</span><svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 13C40 5 90 4 196 10"/></svg></span> a los gatos','Todo lo que se vende aquí va directo a los gatos: pienso, arena, veterinario y algún que otro capricho. Tú te llevas algo especial y ellos, una vida mejor.')+'''
<section style="padding-top:10px"><div class="wrap"><div id="tienda"></div>
 <ul class="como-funciona">
  <li data-r><b>1. Elige</b>Echa un vistazo a los productos y encuentra el que te enamore.</li>
  <li data-r><b>2. Compra en Wallapop</b>Cada producto te lleva a su anuncio, con pago y envío seguros.</li>
  <li data-r><b>3. Ayudas a los gatos</b>Todo lo recaudado va a la protectora. ¡Gracias por cada compra!</li>
 </ul>
</div></section>''',
'E.tienda($("#tienda"));E.carga(()=>{});',extra='<script src="tienda.js"></script>')

page('juega.html','Salta con Otto','Juega con Otto, el gatito saltarín de Els Mishus: esquiva pepinos, recoge latas y bate tu récord.',
cab('Minijuego','Salta con <span class="subraya"><span>Otto</span><svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M4 13C40 5 90 4 196 10"/></svg></span>','Otto es nuestro gatito saltarín. Le dan pánico los pepinos y las aspiradoras, pero haría cualquier cosa por una lata. ¿Le ayudas?')+'''
<section style="padding-top:0"><div class="wrap"><div id="ottoJuego" data-r></div>
 <div class="otto-teaser" data-r style="margin-top:40px"><div></div><div><h2 style="font-size:clamp(1.5rem,5vw,2.2rem)">Otto es de mentira, ellos no</h2><p>Hay gatos de verdad esperando una familia. Si te ha gustado Otto, imagina tener uno en el sofá.</p></div><a class="btn" href="en-adopcion.html">Ver gatos en adopción</a></div>
</div></section>''',
'E.otto($("#ottoJuego"));E.carga(()=>{});',extra='<script src="otto.js"></script>')

page('blog.html','Blog','Consejos, novedades e historias gatunas de Els Mishus.',
cab('Blog','Historias gatunas','Consejos, novedades y alguna que otra aventura. Lectura recomendada con un gato encima del teclado.')+'''
<section style="padding-top:10px"><div class="wrap"><div class="entradas">
 <a class="entrada" href="blog-pensando-en-adoptar.html" data-r><img src="img/blog-adoptar.jpg" alt="Gatito blanco y negro sobre una manta" loading="lazy"><div><span class="fecha">3 de noviembre · 2 min de lectura</span><h2 style="margin-top:8px">¿Estás pensando en adoptar?</h2><p>Si estás a punto de cambiarle la vida a un gatit@, estás en el lugar adecuado. Te contamos cómo funciona la adopción y qué debes tener en cuenta al adoptar con nosotras.</p></div></a>
</div></div></section>''','E.carga(()=>{});')

# artículo: conservar cuerpo
art=open('/home/user/web/v2/blog-pensando-en-adoptar.html').read()
body=re.search(r'<main>\n(.*)\n</main>',art,re.S).group(1)
page('blog-pensando-en-adoptar.html','¿Estás pensando en adoptar?','Cómo funciona la adopción en Els Mishus: protocolo veterinario, tasa, protecciones y más.',body,'E.carga(()=>{});')
print("ok")
