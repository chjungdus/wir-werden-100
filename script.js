{
const $ = id => document.getElementById(id);
const FEST = window.FEST || {};
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const zufall = (a, b) => a + Math.random() * (b - a);
const klemme = (v, a, b) => Math.max(a, Math.min(b, v));
let es = false;
const T = (de, sp) => es ? sp : de;

/* ---------- Sprache ---------- */
const ES = {
  n1:'La fiesta', n2:'Fotos', n3:'Velas', n4:'Confirmar',
  h1:'Cumplimos 100.', h2:'Maite cumple 50. Christof cumple 50. Juntos suman un siglo entero, y lo celebramos con vosotros.', h3:'¿Os apuntáis?', h4:'Cuándo y dónde',
  k1:'Cien perlas, cien años', k2:'50 de ella, 50 de él. Tira sin miedo, que aguanta.', k3:'El original, en el cuello de su dueña',
  f1:'La fiesta', f2:'Cuándo', f3:'Dónde', f4:'Confirmar',
  w1:'Los separaban 1.220 kilómetros', w2:'Es la distancia en línea recta entre Espinosa de los Monteros, en el norte de España, y Offenbach am Main. De un sitio es Maite, del otro Christof.', w3:'Aun así se encontraron. Hoy viven en Düsseldorf con Mateo, Anton y Teresa.',
  g1:'Los primeros 100 años en imágenes', g2:'La lleva en brazos. Al menos para esta foto.', g3:'Platos vacíos, buen humor', g4:'El collar también estuvo aquí', g5:'Una pausa corta. Muy corta.', g6:'Berlín, tiempo de gorro', g7:'Frío, pero con buena luz', g8:'Y así se ven hoy 100 años',
  c1:'Ya tienen una vela. Faltan 99.', c2:'Aquí están las 100. Pasa el dedo o el ratón por encima para apagarlas.',
  r1:'¿Venís?', r2:'Responde con sinceridad. Los dos botones funcionan con total normalidad.', r3:'Sí, claro', r5:'¿Viene solo una parte de la familia? Pulsad Sí y luego apuntáis a cada persona por separado.',
  a1:'¿Quiénes sois?', a2:'Falta un nombre. Si no, no sabrán de quién se trata.', a3:'Apuntad a cada persona por separado y decid si viene o no.', a4:'Otra persona', a5:'¿Hay algo que no comáis?', a5p:'p. ej. dos somos vegetarianos',
  a6:'La pregunta más importante: ¿tortilla o Grüne Soße?', a7:'Tortilla', a8:'Grüne Soße', a9:'Las dos, y doble',
  b1:'¿Cuántas ganas tenéis?', b2:'¿Con qué canción bailáis seguro?', b3:'Sacar una excusa', b5:'Lo he pensado mejor', b6:'¿Qué pasa con estos datos?',
  b7:'Llegan a una hoja privada de Google de Maite y Christof y solo se usan para organizar la fiesta. Si queréis cambiar o borrar algo, decídselo a ellos.',
  d8:'Apuntar a otra familia', d9:'Modo de prueba: la hoja aún no está conectada, esta respuesta no se ha guardado en ningún sitio.',
  z1:'¡Hasta pronto! Bis bald.'
};
const felder = [...document.querySelectorAll('[data-i]')].map(e => [e, e.textContent, e.dataset.i]);
const phDe = $('essen').placeholder;
const neuZeichnen = [];
function sprache(sp) {
  es = sp;
  document.documentElement.lang = sp ? 'es' : 'de';
  document.title = T('Maite und Christof werden 100', 'Maite y Christof cumplen 100');
  felder.forEach(([e, de, k]) => { if (ES[k]) e.textContent = sp ? ES[k] : de; });
  $('essen').placeholder = sp ? ES.a5p : phDe;
  const b = $('sprache');
  b.textContent = sp ? 'Deutsch' : 'Español';
  b.lang = sp ? 'de' : 'es';
  b.setAttribute('aria-label', sp ? 'Auf Deutsch umschalten' : 'Cambiar a español');
  neuZeichnen.forEach(f => f());
}
$('sprache').onclick = () => { sprache(!es); try { localStorage.fest_sprache = es ? 'es' : 'de'; } catch {} };

/* ---------- Eckdaten aus config.js ---------- */
neuZeichnen.push(() => {
  const w = o => (o && (es ? o.es || o.de : o.de)) || '';
  const setze = (id, text, leer) => { $(id).textContent = text || leer; $(id).classList.toggle('offen', !text); };
  setze('f-wann', [w(FEST.datum), w(FEST.uhrzeit)].filter(Boolean).join(', '), T('Der Termin steht noch nicht fest. Er kommt genau hier hin.', 'La fecha aún no está decidida. Aparecerá aquí.'));
  setze('f-wo', w(FEST.ort), T('Der Ort steht noch nicht fest.', 'El lugar aún no está decidido.'));
  const bis = w(FEST.zusageBis);
  setze('f-bis', bis && T('Bis ', 'Hasta el ') + bis, T('Am besten gleich, dann ist es erledigt.', 'Mejor ahora mismo, y listo.'));
});

/* ---------- Perlen malen (nach Maites Kette) ---------- */
/* Farbwelten: a = Hauptfarbe, b = helle Fläche, c = dritte Farbe, t = Textfarbe, k = Perlen, bild = Startfoto */
const WELTEN = {
  abend: { n:'Abendlicht', a:'#17394a', b:'#f1ba88', c:'#9c4530', t:'#102630', k:['#17394a','#f1ba88','#9c4530','#fbeee0','#4f7f8c','#d98452','#0f2833','#ffd9b3','#7ba3a8','#b8603f'], bild:'fluss', pos:'55% 40%', alt:'Maite und Christof auf einer Brücke im Abendlicht' }
};
let welt = 'abend', FARBEN = WELTEN[welt].k;
const neuAufbau = [];
function perle(i) {
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const x = c.getContext('2d'), f = FARBEN[(i * 7) % 10], g = FARBEN[(i * 3 + 4) % 10], art = welt === 'bunt' ? i % 5 : [0, 0, 2, 0, 0, 0, 3, 0, 0, 0][i % 10]; // ruhigere Perlen in den ruhigen Welten
  x.beginPath(); x.arc(48, 48, 46, 0, 7); x.clip();
  x.fillStyle = f; x.fillRect(0, 0, 96, 96);
  x.fillStyle = x.strokeStyle = g === f ? '#fff' : g;
  if (art === 1) for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(16 + (k % 3) * 32, 16 + (k / 3 | 0) * 32, 8, 0, 7); x.fill(); }
  if (art === 2) { x.fillRect(38, 0, 20, 96); if (welt === 'bunt') { x.fillStyle = '#fff'; x.fillRect(29, 0, 5, 96); x.fillRect(62, 0, 5, 96); } }
  if (art === 3) { x.lineWidth = 8; for (let k = -1; k < 5; k++) { x.beginPath(); x.moveTo(-5, k * 26); x.bezierCurveTo(30, k * 26 - 26, 60, k * 26 + 36, 101, k * 26); x.stroke(); } }
  let v = x.createRadialGradient(36, 30, 6, 48, 48, 50);
  v.addColorStop(0, '#ffffff66'); v.addColorStop(.35, '#ffffff00'); v.addColorStop(.7, '#00000010'); v.addColorStop(1, '#00000070');
  x.fillStyle = v; x.fillRect(0, 0, 96, 96);
  return c;
}
const PERLEN = Array.from({ length: 50 }, (_, i) => perle(i));

/* Leinwand in passender Auflösung, läuft nur wenn sichtbar */
function buehne(id, aufbau, bild) {
  const c = $(id), x = c.getContext('2d'); let W = 0, H = 0, an = false, sichtbar = false;
  const groesse = () => {
    const w = c.clientWidth, h = c.clientHeight; if (!w || (w === W && h === H)) return;
    W = w; H = h; const d = Math.min(2, devicePixelRatio || 1);
    c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); aufbau(W, H); bild(x, W, H, 0);
  };
  let alt = 0;
  const lauf = t => {
    if (!sichtbar) { an = false; return; }
    const dt = Math.min(40, t - alt || 16); alt = t; bild(x, W, H, dt); requestAnimationFrame(lauf);
  };
  new ResizeObserver(groesse).observe(c);
  new IntersectionObserver(e => { sichtbar = e[e.length - 1].isIntersecting; if (sichtbar && !an) { an = true; requestAnimationFrame(t => { alt = t; lauf(t); }); } }).observe(c);
  neuAufbau.push(() => { if (W) { aufbau(W, H); bild(x, W, H, 0); } });
  groesse();
  return c;
}

/* ---------- Ton ---------- */
let ton;
function pling(n) {
  try {
    ton ??= new (window.AudioContext || window.webkitAudioContext)(); ton.resume();
    const o = ton.createOscillator(), g = ton.createGain(), t = ton.currentTime, leiter = [0, 2, 4, 7, 9];
    o.type = 'triangle'; o.frequency.value = 330 * 2 ** ((leiter[n % 5] + 12 * ((n / 5 | 0) % 2)) / 12);
    g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .5);
    o.connect(g).connect(ton.destination); o.start(t); o.stop(t + .5);
  } catch {}
}

/* ---------- Kette ---------- */
{
  let P = [], fest = -1, zx = 0, zy = 0, gewaehlt = -1;
  const c = buehne('perlen', (W, H) => {
    const S = W * .94, D = H - 70, L = Math.sqrt(S * S + 16 / 3 * D * D) * 1.01;
    const roh = Array.from({ length: 100 }, (_, i) => .6 + .75 * Math.sin(Math.PI * i / 99) + ((i * 37) % 10) / 28);
    const m = L / (2 * roh.reduce((a, b) => a + b));
    P = roh.map((r, i) => { const t = i / 99, x = W * .03 + S * t, y = -8 + D * (1 - (2 * t - 1) ** 2); return { r: r * m, x, y, ox: x, oy: y }; });
    for (let k = 0; k < 500; k++) schritt(W, H);
    if (!ruhig) P.forEach((p, i) => p.ox -= Math.sin(i / 99 * Math.PI) * 5);
  }, (x, W, H, dt) => {
    if (dt) schritt(W, H);
    x.clearRect(0, 0, W, H);
    for (let i = 0; i < 100; i++) {
      const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(99, i + 1)];
      x.save(); x.translate(p.x, p.y); x.rotate(Math.atan2(b.y - a.y, b.x - a.x));
      const r = p.r * (i === gewaehlt ? 1.35 : 1); x.drawImage(PERLEN[i % 50], -r, -r, 2 * r, 2 * r); x.restore();
    }
  });
  function schritt(W, H) {
    for (let i = 1; i < 99; i++) { const p = P[i], vx = (p.x - p.ox) * .985, vy = (p.y - p.oy) * .985; p.ox = p.x; p.oy = p.y; p.x += vx; p.y += vy + .5; }
    for (let k = 0; k < 45; k++) {
      if (fest >= 0) { P[fest].x = zx; P[fest].y = zy; }
      for (let i = 0; i < 99; i++) {
        const a = P[i], b = P[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, s = (d - (a.r + b.r) * .97) / d / 2;
        const af = i === 0 || i === fest, bf = i + 1 === 99 || i + 1 === fest, w = af || bf ? 2 : 1;
        if (!af) { a.x += dx * s * w; a.y += dy * s * w; }
        if (!bf) { b.x -= dx * s * w; b.y -= dy * s * w; }
      }
    }
  }
  const ort = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const treffer = (x, y) => { let b = -1, bd = 30; P.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (i && i < 99 && d < bd) { bd = d; b = i; } }); return b; };
  const zeig = () => { $('perlenzahl').textContent = gewaehlt < 0 ? '' : gewaehlt < 50 ? T(`Das ist Maites Jahr ${gewaehlt + 1}`, `Este es el año ${gewaehlt + 1} de Maite`) : T(`Das ist Christofs Jahr ${gewaehlt - 49}`, `Este es el año ${gewaehlt - 49} de Christof`); };
  neuZeichnen.push(zeig);
  c.addEventListener('touchstart', e => { const r = c.getBoundingClientRect(), t = e.touches[0]; if (treffer(t.clientX - r.left, t.clientY - r.top) >= 0) e.preventDefault(); }, { passive: false });
  c.addEventListener('pointerdown', e => { const [x, y] = ort(e); fest = treffer(x, y); if (fest < 0) return; zx = x; zy = y; gewaehlt = fest; c.setPointerCapture(e.pointerId); c.classList.add('zieht'); pling(fest); zeig(); });
  c.addEventListener('pointermove', e => { if (fest >= 0) [zx, zy] = ort(e); });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { fest = -1; c.classList.remove('zieht'); });
}

/* ---------- Fotostreifen ---------- */
{
  const s = $('streifen'), geh = r => s.scrollBy({ left: r * s.clientWidth * .7, behavior: ruhig ? 'auto' : 'smooth' });
  $('zurueck').onclick = () => geh(-1); $('weiter').onclick = () => geh(1);
  s.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); geh(e.key === 'ArrowRight' ? 1 : -1); } });
}

/* ---------- Christof wecken ---------- */
{
  let n = 0;
  const S = [
    ['So wird das nichts mit der Party. Weck ihn bitte.', 'Así no hay fiesta. Despiértalo, por favor.'],
    ['Nichts. Gar nichts.', 'Nada. Absolutamente nada.'],
    ['Er hat gezuckt. Glauben wir.', 'Se ha movido. Creemos.'],
    ['Jetzt schnarcht er lauter.', 'Ahora ronca más fuerte.'],
    ['Flüster ihm mal was von Grüner Soße ins Ohr.', 'Susúrrale algo sobre comida.'],
    ['Ein Auge ist offen. Nicht aufhören!', 'Ha abierto un ojo. ¡No pares!'],
    ['Na bitte. Feierlaune hat er auch schon.', 'Por fin. Y ya con ganas de fiesta.']
  ];
  const zeig = () => {
    const wach = n === 6;
    $('schlaf').hidden = wach; $('wach').hidden = !wach;
    $('weck-p').textContent = T(...S[n]);
    $('weck-h').textContent = wach ? T('Christof ist wach!', '¡Christof está despierto!') : T('Christof schläft noch', 'Christof sigue dormido');
    $('wecken').textContent = wach ? T('Wieder hinlegen', 'Que siga durmiendo') : n > 3 ? T('Fester!', '¡Más fuerte!') : T('Anstupsen', 'Darle un toque');
    $('weckbild').setAttribute('aria-label', $('wecken').textContent);
  };
  const stups = () => {
    n = (n + 1) % 7; zeig(); const b = $('weckbild'); b.classList.remove('ruckel'); void b.offsetWidth; if (n) b.classList.add('ruckel');
    if (n === 6) regen(70, b);
  };
  $('wecken').onclick = $('weckbild').onclick = stups; neuZeichnen.push(zeig);
}

/* ---------- 100 Kerzen ---------- */
{
  let K = [], E = [], rauch = [], zeit = 0, trick = false, lage = 0, letzter = null;
  const leuchten = document.createElement('canvas'); leuchten.width = leuchten.height = 64;
  { const x = leuchten.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#ffb84a88'); g.addColorStop(1, '#ffb84a00'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const an = () => K.filter(k => k.an).length;
  const zeig = () => {
    const n = an(); $('brennt').textContent = n;
    $('brennt-t').textContent = !n ? T('Alle aus. Wünscht euch was!', 'Todas apagadas. ¡Pedid un deseo!') : lage === 1 ? T('brennen. Zugluft, 25 sind wieder an!', 'encendidas. ¡Corriente! 25 han vuelto a arder.') : T('brennen noch', 'siguen encendidas');
    $('anzuenden').textContent = n ? T('Kräftig pusten', 'Soplar fuerte') : T('Wieder anzünden', 'Encender otra vez');
  };
  const c = buehne('torte', (W, H) => {
    const alt = K.map(k => k.an), h = H * .235, B = Math.min(W * .94, 1080), unten = H - 8;
    const f = WELTEN[welt];
    E = [[.46, 21, f.b, f.a], [.72, 33, '#f7f0e4', f.c], [1, 46, f.a, f.b]].map(([f, n, farbe, guss], i) => ({ b: B * f, n, farbe, guss, y: unten - h * (3 - i), h }));
    K = [];
    E.forEach((e, z) => { for (let i = 0; i < e.n; i++) K.push({ z, x: W / 2 - e.b / 2 + e.b * (i + .5) / e.n, y: e.y + (i % 2 ? 7 : 1), l: H * .085 + (i * 7 % 5), f: FARBEN[(i * 3 + z) % 10], w: Math.min(5, e.b / e.n * .42), p: Math.random() * 9, an: alt[K.length] ?? true }); });
  }, (x, W, H, dt) => {
    zeit += dt / 1000; x.clearRect(0, 0, W, H);
    E.forEach((e, z) => {
      const l = W / 2 - e.b / 2;
      x.fillStyle = e.farbe; x.beginPath(); x.roundRect(l, e.y, e.b, e.h + 4, [8, 8, 0, 0]); x.fill();
      x.fillStyle = e.guss; const n = Math.round(e.b / 34), s = e.b / n;
      x.beginPath(); x.moveTo(l, e.y + 14); x.arcTo(l, e.y, l + 14, e.y, 8); x.lineTo(l + e.b - 8, e.y); x.arcTo(l + e.b, e.y, l + e.b, e.y + 8, 8); x.lineTo(l + e.b, e.y + 16);
      for (let i = n; i-- > 0;) x.bezierCurveTo(l + (i + 1) * s, e.y + 30 + (i * 5 % 3) * 7, l + i * s, e.y + 30 + (i * 5 % 3) * 7, l + i * s, e.y + 16);
      x.fill();
      for (const k of K) if (k.z === z) {
        x.fillStyle = k.f; x.fillRect(k.x - k.w / 2, k.y - k.l, k.w, k.l + 4);
        x.fillStyle = '#ffffff70'; x.fillRect(k.x - k.w / 2, k.y - k.l, k.w * .3, k.l + 4);
      }
    });
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = W < 700 ? .4 : 1;
    for (const k of K) if (k.an) x.drawImage(leuchten, k.x - 26, k.y - k.l - 34, 52, 52);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    for (const k of K) if (k.an) {
      const s = ruhig ? 0 : Math.sin(zeit * 9 + k.p) * 1.3 + Math.sin(zeit * 23 + k.p * 3) * .6, y = k.y - k.l, b = Math.min(4.2, k.w + .6);
      for (const [f, g] of [['#ff9a1f', 1], ['#fff3b0', .55]]) { x.fillStyle = f; x.beginPath(); x.moveTo(k.x + s, y - 15 * g - 2); x.quadraticCurveTo(k.x + b * g * 1.5, y - 3, k.x, y); x.quadraticCurveTo(k.x - b * g * 1.5, y - 3, k.x + s, y - 15 * g - 2); x.fill(); }
    }
    rauch = rauch.filter(r => (r.t += dt / 900) < 1);
    for (const r of rauch) { x.fillStyle = `rgba(230,215,200,${.35 * (1 - r.t)})`; x.beginPath(); x.arc(r.x + Math.sin(r.t * 7 + r.p) * 6, r.y - r.t * 46, 2 + r.t * 6, 0, 7); x.fill(); }
  });
  const aus = k => { if (!k.an) return; k.an = false; rauch.push({ x: k.x, y: k.y - k.l, t: 0, p: k.p }); };
  function pruefe() {
    const n = an();
    if (n < 7 && !trick) { trick = true; lage = 1; K.filter(k => !k.an).sort(() => Math.random() - .5).slice(0, 25).forEach(k => k.an = true); }
    else if (n < 20) lage = 2;
    if (!n && lage !== 3) { lage = 3; regen(120, c); }
    zeig();
  }
  const pusten = e => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, [ax, ay] = letzter || [x, y]; letzter = [x, y];
    const q = (x - ax) ** 2 + (y - ay) ** 2; let was = false;
    for (const k of K) if (k.an) { // trifft Flamme und Kerze, auch bei schnellen Wischern
      const ky = k.y - k.l - 6, t = q ? klemme(((k.x - ax) * (x - ax) + (ky + k.l / 2 - ay) * (y - ay)) / q, 0, 1) : 0, px = ax + t * (x - ax), py = ay + t * (y - ay);
      if (Math.hypot(px - k.x, py - klemme(py, ky, k.y)) < 14) { aus(k); was = true; }
    }
    if (was) pruefe();
  };
  c.addEventListener('pointermove', pusten); c.addEventListener('pointerdown', e => { letzter = null; pusten(e); });
  for (const n of ['pointerleave', 'pointerup', 'pointercancel']) c.addEventListener(n, () => letzter = null);
  $('anzuenden').onclick = () => {
    if (an()) { K.filter(k => k.an).sort(() => Math.random() - .5).slice(0, 18).forEach(aus); pruefe(); }
    else { K.forEach(k => k.an = true); trick = false; lage = 0; zeig(); }
  };
  neuZeichnen.push(zeig);
}

/* ---------- Perlenregen ---------- */
let tropfen = [];
function regen(n, von) {
  if (ruhig) return;
  const c = $('regen'), x = c.getContext('2d'), lief = tropfen.length, r = von.getBoundingClientRect();
  c.style.display = 'block'; c.width = innerWidth; c.height = innerHeight;
  const mx = r.left + r.width / 2, my = klemme(r.top + r.height / 2, 80, innerHeight - 40);
  for (let i = 0; i < n; i++) tropfen.push({ x: mx, y: my, vx: zufall(-11, 11), vy: zufall(-19, -5), r: zufall(6, 15), p: PERLEN[Math.random() * 50 | 0], a: zufall(0, 6), h: 0 });
  if (lief) return;
  const lauf = () => {
    x.clearRect(0, 0, c.width, c.height);
    tropfen = tropfen.filter(t => t.y < c.height + 40);
    for (const t of tropfen) {
      t.vy += .55; t.x += t.vx; t.y += t.vy; t.a += t.vx * .03;
      if (t.y > c.height - t.r && t.vy > 0 && t.h++ < 2) { t.vy *= -.5; t.y = c.height - t.r; }
      x.save(); x.translate(t.x, t.y); x.rotate(t.a); x.drawImage(t.p, -t.r, -t.r, 2 * t.r, 2 * t.r); x.restore();
    }
    tropfen.length ? requestAnimationFrame(lauf) : c.style.display = 'none';
  };
  lauf();
}

/* ---------- Ja / Nein ---------- */
const arena = $('arena'), ja = $('ja'), nein = $('nein');
const GENUG = 4; // so oft haut das Nein ab, dann gibt es auf
const FLUCHT = [
  ['Nein', 'No', 'Ganz ehrlich antworten. Beide Knöpfe funktionieren völlig normal.', 'Responde con sinceridad. Los dos botones funcionan con total normalidad.'],
  ['Huch', 'Uy', 'Komisch. Der ist sonst nicht so.', 'Qué raro. Normalmente no hace esto.'],
  ['Zu langsam', 'Qué lento', 'Das Ja kommt dir sogar entgegen.', 'El sí hasta se te acerca.'],
  ['Olé', 'Olé', 'Schöne Drehung. Bringt aber nichts.', 'Buen giro. Pero no sirve de nada.'],
  ['Na gut, nein', 'Vale, no', 'Er gibt auf. Jetzt kannst du ihn anklicken, wenn du es übers Herz bringst.', 'Se rinde. Ya puedes pulsarlo, si te atreves.']
];
let flucht = 0, A = { w: 0, h: 0 }, J = { x: 0, y: 0 }, N = { x: 0, y: 0 }, sperre = 0;
const legen = (el, o) => { // o = Mittelpunkt, bleibt immer in der Arena
  const w = el.offsetWidth / 2 + 8, h = el.offsetHeight / 2 + 8;
  o.x = klemme(o.x, w, Math.max(w, A.w - w)); o.y = klemme(o.y, h, A.h - h);
  el.style.transform = `translate(${o.x - el.offsetWidth / 2}px,${o.y - el.offsetHeight / 2}px)`;
};
function aufstellen() {
  A = { w: arena.clientWidth, h: arena.clientHeight }; if (!A.w) return;
  J = { x: A.w * .27, y: A.h * .5 }; N = { x: A.w * .76, y: A.h * .5 }; legen(ja, J); legen(nein, N);
}
function neinText() { const [a, b, c, d] = FLUCHT[flucht]; nein.textContent = T(a, b); $('frage-p').textContent = T(c, d); nein.classList.toggle('muede', flucht >= GENUG); }
neuZeichnen.push(() => { neinText(); ja.textContent = T('Ja, klar', 'Sí, claro'); aufstellen(); });
new ResizeObserver(() => { if (arena.clientWidth !== A.w) aufstellen(); }).observe(arena);
function weg(px, py) {
  flucht++; sperre = performance.now() + 380; neinText();
  let best = -1, ziel = { ...N };
  for (let i = 0; i < 40; i++) {
    const w = nein.offsetWidth / 2 + 8, o = { x: zufall(w, A.w - w), y: zufall(46, A.h - 46) };
    const frei = Math.abs(o.x - J.x) > (nein.offsetWidth + ja.offsetWidth) / 2 || Math.abs(o.y - J.y) > 80;
    const d = Math.min(Math.hypot(o.x - px, o.y - py), 330) + (frei ? 200 : 0) + Math.random() * 60; if (d > best) { best = d; ziel = o; }
  }
  N = ziel; legen(nein, N);
}
const amOrt = e => { const r = arena.getBoundingClientRect(); return [e.clientX - r.left - arena.clientLeft, e.clientY - r.top - arena.clientTop]; };
const nahe = (px, py, el, o, rand) => Math.abs(px - o.x) < el.offsetWidth / 2 + rand && Math.abs(py - o.y) < el.offsetHeight / 2 + rand;
arena.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || ruhig || flucht >= GENUG) return;
  const [x, y] = amOrt(e);
  if (performance.now() > sperre && nahe(x, y, nein, N, 10)) weg(x, y);
  if (!nahe(x, y, ja, J, 0) && Math.hypot(x - J.x, y - J.y) < 420) { const o = { x: J.x + (x - J.x) * .09, y: J.y + (y - J.y) * .09 }; J = o; legen(ja, J); }
});
nein.addEventListener('pointerdown', e => {
  if (ruhig || flucht >= GENUG) return;
  e.preventDefault(); const [x, y] = amOrt(e);
  J = { x, y }; legen(ja, J); weg(x, y); // das Ja springt genau unter den Finger
});
nein.addEventListener('click', e => {
  if (e.detail !== 0 && performance.now() < sperre + 200) return; // Klick, der noch zur letzten Flucht gehört
  if (ruhig || flucht >= GENUG || e.detail === 0) zeigeFormular(false);
});
ja.addEventListener('click', () => { regen(60, ja); zeigeFormular(true); });

/* ---------- Formular ---------- */
const F = $('formular'); let kommt = true, nr = null, ersteAntwort = true;
const formText = () => {
  $('form-h').textContent = ersteAntwort ? T('Wusste ich es doch.', '¡Lo sabía!') : T('Autsch.', 'Ay.');
  $('form-p').textContent = ersteAntwort ? T('Noch ein paar Fragen, dann seid ihr offiziell auf der Liste.', 'Unas preguntas más y estáis oficialmente en la lista.') : T('Schade! Sagt den beiden wenigstens, wer fehlt. Eine gute Ausrede hilft.', '¡Qué pena! Decidles al menos quién falta. Una buena excusa ayuda.');
  $('text-l').textContent = kommt ? T('Wollt ihr den beiden noch etwas sagen?', '¿Queréis decirles algo más?') : T('Eure Ausrede', 'Vuestra excusa');
  if (!$('senden').disabled) $('senden').textContent = kommt ? T('Abschicken', 'Enviar') : T('Schweren Herzens absagen', 'Decir que no, con pena');
};

/* Personenliste: jede Person kommt oder kommt nicht */
const MAX = 15;
let leute = [], pid = 0;
const neu = da => ({ id: ++pid, name: '', da, kind: false });
function malen(fokus) {
  const el = $('leute'); el.replaceChildren(...leute.map((p, i) => {
    const d = document.createElement('div'); d.className = 'person';
    const name = T(i ? `Name von Person ${i + 1}` : 'Dein Name', i ? `Nombre de la persona ${i + 1}` : 'Tu nombre');
    const wahl = (art, a, b, an) => `<div class="zwei ${art}" role="group"><label><input type="radio" name="${art}${p.id}" value="1" ${an ? 'checked' : ''}><span>${a}</span></label><label><input type="radio" name="${art}${p.id}" value="0" ${an ? '' : 'checked'}><span>${b}</span></label></div>`;
    d.innerHTML = `<div class="kopf"><input id="p${p.id}" maxlength="80" aria-label="${name}" placeholder="${name}" ${i ? 'autocomplete="off"' : 'autocomplete="name"'}>${leute.length > 1 ? `<button type="button" class="weg" aria-label="${T('Person entfernen', 'Quitar persona')}"><svg viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16"/></svg></button>` : ''}</div>` +
      wahl('da', T('Kommt', 'Viene'), T('Kommt nicht', 'No viene'), p.da) + wahl('gross', T('Erwachsen', 'Adulto'), T('Kind', 'Niño/a'), !p.kind);
    const f = d.querySelector('.kopf input'); f.value = p.name;
    f.oninput = () => { p.name = f.value; f.removeAttribute('aria-invalid'); $('name-f').hidden = true; };
    d.querySelectorAll('.da input').forEach(x => x.onchange = () => { p.da = x.value === '1'; stand(p); });
    d.querySelectorAll('.gross input').forEach(x => x.onchange = () => { p.kind = x.value === '0'; });
    const w = d.querySelector('.weg'); if (w) w.onclick = () => { leute = leute.filter(q => q !== p); malen(); stand(); $('dazu').focus(); };
    return d;
  }));
  $('dazu').hidden = leute.length >= MAX;
  if (fokus) $('p' + fokus).focus();
}
function stand(p) {
  kommt = leute.some(q => q.da); F.classList.toggle('ist-nein', !kommt); formText();
  const n = p && (p.name.trim().split(' ')[0] || T('Diese Person', 'Esta persona'));
  $('leute-s').textContent = !p ? '' : p.da ? T(`${n} ist dabei. Sehr gut.`, `${n} se apunta. Muy bien.`) : T(`${n} verpasst was. Bitte ausrichten.`, `${n} se lo pierde. Que conste.`);
}
$('dazu').onclick = () => { const p = neu(ersteAntwort); leute.push(p); malen(p.id); stand(); };
neuZeichnen.push(() => { formText(); if (leute.length) malen(); $('leute-s').textContent = ''; });
function zeigeFormular(j) {
  ersteAntwort = j; if (!leute.length) leute = [neu(j)]; else leute.forEach(p => p.da = j);
  malen(); stand(); $('text').value = '';
  $('frage').hidden = true; $('danke').hidden = true; F.hidden = false; hin('form-h');
}
const hin = id => { $(id).focus({ preventScroll: true }); $('dabei').scrollIntoView({ behavior: ruhig ? 'auto' : 'smooth' }); };
$('doch').onclick = () => { F.hidden = true; $('frage').hidden = false; flucht = 0; neinText(); aufstellen(); $('sende-f').hidden = true; };

const teamText = () => {
  const t = F.team.value;
  $('team-s').textContent = t === 'Tortilla' ? T('Maite nickt zufrieden.', 'Maite asiente satisfecha.') : t === 'Grüne Soße' ? T('Offenbach dankt dir.', 'Offenbach te lo agradece.') : t ? T('Sehr diplomatisch. Und sehr hungrig.', 'Muy diplomático. Y con mucha hambre.') : '';
};
F.team.forEach(r => r.onchange = teamText); neuZeichnen.push(teamText);

/* Vorfreude: unter 50 geht nicht */
let freude = 50, gerutscht = false;
const freudeText = () => {
  $('freude-z').textContent = freude + ' %';
  $('freude-s').textContent = gerutscht ? T('Weniger als 50 geht hier nicht. Aus Prinzip.', 'Aquí no se puede bajar de 50. Por principio.') : freude === 100 ? T('Hundert! Passend zum Anlass.', '¡Cien! Como la ocasión.') : freude > 80 ? T('Fast wie die beiden selbst.', 'Casi como ellos dos.') : freude > 50 ? T('Da geht noch was.', 'Aún se puede más.') : '';
};
$('freude').oninput = e => { const v = +e.target.value; gerutscht = v < 50; freude = Math.max(50, v); if (ruhig && gerutscht) e.target.value = 50; freudeText(); };
$('freude').onchange = e => {
  if (+e.target.value >= 50) return;
  const los = +e.target.value, t0 = performance.now();
  const hoch = t => { const p = Math.min(1, (t - t0) / 450), b = 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2; e.target.value = los + (50 - los) * b; if (p < 1) requestAnimationFrame(hoch); };
  requestAnimationFrame(hoch);
};
neuZeichnen.push(freudeText);

const AUSREDEN = [
  ['Mein Goldfisch hat am selben Tag Geburtstag.', 'Mi pez de colores cumple años el mismo día.'],
  ['Ich habe noch Nudeln auf dem Herd. Seit Dienstag.', 'Tengo la pasta en el fuego. Desde el martes.'],
  ['Mein Sofa lässt mich nicht los.', 'Mi sofá no me suelta.'],
  ['Ich habe versehentlich schon beim 99. gefeiert.', 'Sin querer ya lo celebré cuando cumplían 99.'],
  ['Ich muss an dem Tag alle meine Socken sortieren.', 'Ese día tengo que emparejar todos mis calcetines.'],
  ['Ich kann nur tanzen, wenn niemand 50 wird.', 'Solo sé bailar cuando nadie cumple 50.'],
  ['Mein Navi weigert sich.', 'Mi GPS se niega.']
];
let aw = Math.random() * 7 | 0;
$('wuerfel').onclick = () => { aw = (aw + 1 + (Math.random() * 5 | 0)) % 7; $('text').value = T(...AUSREDEN[aw]); };

F.onsubmit = async e => {
  e.preventDefault(); if ($('senden').disabled) return;
  const leer = leute.find(p => !p.name.trim());
  if (leer) { $('name-f').hidden = false; const f = $('p' + leer.id); f.setAttribute('aria-invalid', 'true'); f.focus(); return; }
  if ($('web').value) return; // Falle für Spam-Roboter
  nr ??= Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const d = { nr, personen: leute.map(p => ({ name: p.name.trim(), kommt: p.da ? 'Ja' : 'Nein', kind: p.kind })), essen: kommt ? $('essen').value.trim() : '', team: kommt ? F.team.value : '', vorfreude: kommt ? freude : '', lied: kommt ? $('lied').value.trim() : '', nachricht: $('text').value.trim(), sprache: es ? 'es' : 'de' };
  const test = !FEST.SHEET_URL; $('sende-f').hidden = true;
  if (!test) {
    $('senden').disabled = true; $('senden').textContent = T('Wird verschickt …', 'Enviando …');
    const stop = new AbortController(), uhr = setTimeout(() => stop.abort(), 20000); let ok = false;
    try { ok = (await (await fetch(FEST.SHEET_URL, { method: 'POST', body: JSON.stringify(d), signal: stop.signal })).json()).ok === true; } catch {}
    clearTimeout(uhr); $('senden').disabled = false; formText();
    if (!ok) { $('sende-f').textContent = T('Das hat nicht geklappt. Bitte gleich noch mal versuchen, eure Angaben sind noch da.', 'No ha funcionado. Inténtalo otra vez, vuestros datos siguen aquí.'); $('sende-f').hidden = false; return; }
  }
  nr = null; F.hidden = true; $('danke').hidden = false; $('test').hidden = !test; dankeName = leute[0].name.trim().split(' ')[0]; fertig = leute.map(p => ({ ...p })); dankeText(); hin('danke-h');
  if (kommt) setTimeout(() => regen(160, $('danke')), 350);
};
let dankeName = '', fertig = [];
const dankeText = () => {
  const da = fertig.filter(p => p.da), weg = fertig.filter(p => !p.da);
  const liste = a => { const n = a.map(p => p.name.trim().split(' ')[0]); return n.length > 1 ? n.slice(0, -1).join(', ') + T(' und ', ' y ') + n[n.length - 1] : n[0] || ''; };
  $('danke-h').textContent = da.length ? T('Bis dann!', '¡Nos vemos!') : T(`Schade, ${dankeName}.`, `Qué pena, ${dankeName}.`);
  $('danke-p').textContent = da.length ? T(`Auf der Liste: ${liste(da)}. Tanzschuhe schon mal suchen.`, `En la lista: ${liste(da)}. Id buscando los zapatos de baile.`) + (weg.length ? T(` Nicht dabei: ${liste(weg)}.`, ` No vienen: ${liste(weg)}.`) : '') : T('Maite und Christof wissen Bescheid. Falls sich etwas ändert, tragt euch einfach neu ein.', 'Maite y Christof ya lo saben. Si algo cambia, apuntaos de nuevo.');
};
neuZeichnen.push(dankeText);
$('nochmal').onclick = () => {
  F.reset(); leute = []; freude = 50; gerutscht = false; freudeText(); teamText();
  $('danke').hidden = true; $('frage').hidden = false; flucht = 0; neinText(); aufstellen(); hin('dabei');
};

/* ---------- Farben anwenden ---------- */
const schrift = 'elegant';
function faerben(name) {
  welt = name; const w = WELTEN[name], st = document.documentElement.style;
  FARBEN = w.k; PERLEN.forEach((_, i) => PERLEN[i] = perle(i));
  for (const [k, v] of [['--pink', w.a], ['--gelb', w.b], ['--blau', w.c], ['--tinte', w.t], ['--titel', schrift === 'elegant' ? 'Gloock,Georgia,serif' : 'Bowlby,Impact,sans-serif']]) st.setProperty(k, v);
  document.documentElement.classList.toggle('elegant', schrift === 'elegant');
  document.querySelector('meta[name=theme-color]').content = w.a;
  const b = $('start-bild'), q = `img/${w.bild}.jpg`;
  if (b.getAttribute('src') !== q) { b.removeAttribute('width'); b.removeAttribute('height'); b.src = q; }
  b.style.objectPosition = w.pos; b.alt = w.alt;
  const wo = $('woher-bild'), wq = `img/${w.woher || 'meer'}.jpg`; if (wo.getAttribute('src') !== wq) wo.src = wq;
  document.querySelectorAll('#streifen img').forEach(i => { const s = i.getAttribute('src'); i.parentNode.hidden = s === q || (w.woher && s === wq); });
  neuAufbau.forEach(f => f()); document.fonts?.ready.then(aufstellen);
}
faerben(welt);

let start = navigator.language?.startsWith('es'); try { if (localStorage.fest_sprache) start = localStorage.fest_sprache === 'es'; } catch {}
sprache(!!start);
document.fonts?.ready.then(aufstellen);
}
