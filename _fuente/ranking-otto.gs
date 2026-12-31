/* Récord y ranking del juego de Otto (Els Mishus).
   Guarda la puntuación más alta y las 50 mejores partidas con el nombre o mote que escribe cada jugador y las latas de esa partida.
   Junto a cada una guarda un código al azar del navegador, que nunca se enseña en la web. */
var MAXIMO = 50;

/* PARA BORRAR A ALGUIEN: escribe su nombre entre las comillas, elige «borrarDelRanking» arriba y pulsa Ejecutar. */
var NOMBRE_A_BORRAR = '';

/* PARA PONER NOMBRE AL RÉCORD QUE YA HABÍA: escríbelo entre las comillas, elige «firmarRecord» arriba y pulsa Ejecutar. */
var NOMBRE_DEL_RECORD = 'Joselito';

function doGet(e) {
  var q = (e && e.parameter) || {};
  return conCandado(function (props) {
    var record = leeRecord(props), p = parseInt(q.p || '0', 10) || 0;
    if (p > record && p < 1000000) { record = p; props.setProperty('record', String(p)); }
    return q.ranking ? respuesta(props) : { record: record };
  });
}

function doPost(e) {
  var d = {};
  try { d = JSON.parse(e.postData.contents) || {}; } catch (x) {}
  var nombre = limpia(d.nombre), p = Math.floor(Number(d.puntos)), id = String(d.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 12);
  if (!nombre) return json({ error: 'nombre' });
  if (!(p > 0 && p < 1000000) || !id) return json({ error: 'puntos' });
  /* cada lata vale 5 puntos: si no cuadra o no llega, se apunta sin latas */
  var latas = typeof d.latas === 'number' && d.latas >= 0 && d.latas * 5 <= p ? Math.floor(d.latas) : null;
  return conCandado(function (props) {
    var puesto = apunta(props, nombre, p, id, latas), r = respuesta(props);
    r.puesto = puesto;
    return r;
  });
}

function apunta(props, nombre, p, id, latas) {
  var l = leeRanking(props), mio = null;
  l.forEach(function (x) { if (x.id === id && x.n.toLowerCase() === nombre.toLowerCase()) mio = x; });
  if (!mio) { mio = { n: nombre, p: p, id: id }; ponLatas(mio, latas); l.push(mio); }
  else if (p > mio.p) { mio.p = p; ponLatas(mio, latas); l.splice(l.indexOf(mio), 1); l.push(mio); }
  l.sort(function (a, b) { return b.p - a.p; });
  l = l.slice(0, MAXIMO);
  props.setProperty('ranking', JSON.stringify(l));
  if (p > leeRecord(props)) props.setProperty('record', String(p));
  return l.indexOf(mio) + 1;
}

function ponLatas(x, latas) { if (latas == null) delete x.l; else x.l = latas; }

function respuesta(props) {
  return { record: leeRecord(props), ranking: leeRanking(props).map(function (x) { return { n: x.n, p: x.p, l: x.l }; }) };
}
function leeRecord(props) { return parseInt(props.getProperty('record'), 10) || 0; }
function leeRanking(props) { try { return JSON.parse(props.getProperty('ranking')) || []; } catch (x) { return []; } }

function limpia(s) {
  s = String(s || '').normalize('NFC').replace(/[^\p{L}\p{N} ._'·-]/gu, '').replace(/\s+/g, ' ').trim();
  s = Array.from(s).slice(0, 16).join('').trim();
  if (!/[\p{L}\p{N}]/u.test(s) || /\d{6}/.test(s.replace(/[ ._-]/g, ''))) return '';
  var llano = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  var feas = /\b(put[ao]s?|mierda|merda|cabron(a|es)?|gilipollas|polla|follar|maric(on|ones)|zorra|nazi|hitler|fuck|shit|bitch|nigger|puta|collons|subnormal)\b/;
  return feas.test(llano) ? '' : s;
}

function conCandado(f) {
  var lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try { return json(f(PropertiesService.getScriptProperties())); } finally { lock.releaseLock(); }
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function borrarDelRanking() {
  var props = PropertiesService.getScriptProperties(), b = NOMBRE_A_BORRAR.trim().toLowerCase();
  if (!b) throw new Error('Escribe primero el nombre en NOMBRE_A_BORRAR');
  var antes = leeRanking(props), quedan = antes.filter(function (x) { return x.n.toLowerCase() !== b; });
  var fuera = antes.filter(function (x) { return x.n.toLowerCase() === b; });
  props.setProperty('ranking', JSON.stringify(quedan));
  /* si el récord era de quien se borra, pasa al siguiente */
  if (fuera.some(function (x) { return x.p >= leeRecord(props); })) props.setProperty('record', String(quedan.length ? quedan[0].p : 0));
  console.log('Borradas: ' + fuera.length);
}
function firmarRecord() {
  var props = PropertiesService.getScriptProperties(), n = limpia(NOMBRE_DEL_RECORD), r = leeRecord(props);
  if (!n) throw new Error('Escribe primero un nombre en NOMBRE_DEL_RECORD');
  if (r && !leeRanking(props).some(function (x) { return x.p >= r; })) apunta(props, n, r, 'casa');
}
