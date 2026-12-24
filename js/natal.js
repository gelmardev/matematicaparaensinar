/* Decoração de Natal que precisa de desenho: neve, árvore, laço e visco.
   Só roda se natal: true em js/config.js. */
(function () {
  if (!document.documentElement.classList.contains('natal')) return;

  function colocar(alvo, html, onde) { if (alvo) alvo.insertAdjacentHTML(onde || 'beforeend', html); }

  // ---- Floco de Koch: cada lado vira 4, duas vezes ----
  function floco() {
    var p = [0, 1, 2].map(function (i) { var a = Math.PI * (2 * i / 3 - .5); return [Math.cos(a) * 18, Math.sin(a) * 18]; });
    for (var n = 0; n < 2; n++) {
      var novo = [];
      p.forEach(function (a, i) {
        var b = p[(i + 1) % p.length], dx = (b[0] - a[0]) / 3, dy = (b[1] - a[1]) / 3;
        var c = [a[0] + dx, a[1] + dy], cos = .5, sen = -Math.sqrt(3) / 2;
        novo.push(a, c, [c[0] + dx * cos - dy * sen, c[1] + dx * sen + dy * cos], [a[0] + 2 * dx, a[1] + 2 * dy]);
      });
      p = novo;
    }
    return 'M' + p.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z';
  }
  var d = floco();
  document.querySelectorAll('.ceu').forEach(function (ceu) {
    var alt = ceu.offsetHeight, s = '';
    for (var i = 0; i < 12; i++) {
      var t = 12 + (i * 7) % 17, dur = 14 + (i * 5) % 11;
      s += '<svg viewBox="-20 -20 40 40" width="' + t + '" height="' + t + '" style="left:' + ((i * 37 + 6) % 98) + '%;opacity:' + (.22 + (i % 4) * .1) +
        ';--parado:' + ((i * 29 + 8) % 88) + '%;--vento:' + ((i % 5) * 16 - 32) + 'px;--queda:' + (alt + 80) + 'px;animation-duration:' + dur + 's;animation-delay:-' + (i * 3.7 % dur).toFixed(1) + 's">' +
        '<path d="' + d + '"/></svg>';
    }
    colocar(ceu, '<div class="neve" aria-hidden="true">' + s + '</div>', 'afterbegin');
  });
  // A neve para quando a seção sai da tela
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (l) {
      l.forEach(function (x) { x.target.querySelectorAll('.neve svg').forEach(function (f) { f.style.animationPlayState = x.isIntersecting ? 'running' : 'paused'; }); });
    });
    document.querySelectorAll('.ceu').forEach(function (c) { obs.observe(c); });
  }

  // ---- Árvore: pontos (x, y) de verdade no plano cartesiano, simétricos em relação ao eixo y ----
  var U = 42, ox = 200, oy = 420;
  function P(x, y) { return [ox + x * U, oy - y * U]; }
  var dir = [[0, 9], [2, 6], [1, 6], [3, 3], [1.5, 3], [4, 0]];
  var esq = dir.slice(1).reverse().map(function (p) { return [-p[0], p[1]]; });
  var pontos = dir.concat(esq);
  var contorno = 'M' + pontos.map(function (p) { return P(p[0], p[1]).join(' '); }).join('L') + 'Z';
  function fio(y, a) { var e = P(-a, y), f = P(a, y); return '<path class="fio" d="M' + e.join(' ') + 'Q' + ox + ' ' + (e[1] + 46) + ' ' + f.join(' ') + '"/>'; }
  function bola(x, y, cor, r, cl) { var p = P(x, y); return '<circle' + (cl ? ' class="' + cl + '"' : '') + ' cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '" fill="' + cor + '"/>'; }
  function rotulo(x, y, t, dx, dy, fim) { var p = P(x, y); return '<text x="' + (p[0] + dx) + '" y="' + (p[1] + dy) + '"' + (fim ? ' text-anchor="end"' : '') + '>' + t + '</text>'; }
  var V = '#e23b46', O = '#ffcb3d', A = '#7db4ff';
  var estrela = [], c = P(0, 9);
  for (var i = 0; i < 10; i++) { var r = i % 2 ? 10 : 23, a = Math.PI * (i / 5 - .5); estrela.push((c[0] + Math.cos(a) * r).toFixed(1) + ',' + (c[1] + Math.sin(a) * r).toFixed(1)); }
  colocar(document.getElementById('heroCena'),
    '<svg class="arvore" viewBox="0 0 400 500" aria-hidden="true">' +
    '<path class="eixo" d="M' + ox + ' 500V8M-8 ' + oy + 'H408"/>' +
    '<rect x="' + (ox - 17) + '" y="' + oy + '" width="34" height="80" fill="#7a4a2b"/>' +
    '<path class="contorno" pathLength="1" d="' + contorno + '"/>' +
    '<g class="enfeites">' + fio(6, 1) + fio(3, 1.5) + fio(1.2, 2.95) +
    '<g class="luz">' + bola(0, 5.45, O, 7) + bola(-1.6, .85, O, 7) + bola(1.6, .85, O, 7) + '</g>' +
    '<g class="luz luz--b">' + bola(0, 2.45, A, 7) + bola(0, .65, A, 7) + '</g>' +
    bola(2, 6, V, 9) + bola(-2, 6, V, 9) + bola(3, 3, O, 9) + bola(-3, 3, O, 9) + bola(4, 0, V, 9) + bola(-4, 0, V, 9) +
    '<polygon points="' + estrela.join(' ') + '" fill="' + O + '"/>' +
    rotulo(0, 9, '(0, 9)', 30, 6) + rotulo(-2, 6, '(−2, 6)', -15, 5, true) + rotulo(-3, 3, '(−3, 3)', -15, 5, true) + rotulo(-4, 0, '(−4, 0)', -2, 28) +
    '</g></svg>', 'afterbegin');

  // ---- Laço na capa dos presentes ----
  colocar(document.querySelector('.pagina-presente .galeria__quadro'),
    '<svg class="laco" viewBox="0 0 170 96" aria-hidden="true"><path d="M78 56 48 94 40 78 22 80 66 48ZM92 56l30 38 8-16 18 2-44-32Z"/>' +
    '<path d="M80 50C52 2 4 6 10 32c4 20 42 26 70 18Z"/><path d="M90 50C118 2 166 6 160 32c-4 20-42 26-70 18Z"/><rect x="70" y="34" width="30" height="28" rx="8"/></svg>');

  // ---- Visco na foto da professora ----
  colocar(document.querySelector('.sobre__foto'),
    '<svg class="visco" viewBox="0 0 120 90" aria-hidden="true"><g fill="#02a25e" stroke="#36695e" stroke-width="2" stroke-linejoin="round">' +
    '<path id="folha" d="M62 52Q54 44 48 46 46 34 36 36 32 24 22 28 16 18 4 18 6 32 14 36 12 46 24 46 26 56 38 52 46 60 62 52Z"/><use href="#folha" transform="translate(124 0) scale(-1 1)"/></g>' +
    '<g fill="#c4232f" stroke="#8f1420" stroke-width="2"><circle cx="54" cy="58" r="9"/><circle cx="71" cy="59" r="9"/><circle cx="62" cy="45" r="9"/></g></svg>');

  // ---- Chão de neve em Cursos ----
  colocar(document.getElementById('cursos'),
    '<svg class="morro" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60Q300 0 600 50T1200 40V120H0Z"/></svg>');
})();
