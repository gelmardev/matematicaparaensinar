/* Menu, destaque da seção atual e filtro de produtos */
(function () {
  var botao = document.getElementById('menuBotao');
  var menu = document.getElementById('menu');
  function abrirMenu(abrir) {
    menu.classList.toggle('aberto', abrir);
    botao.setAttribute('aria-expanded', String(abrir));
    botao.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  }
  botao.addEventListener('click', function () { abrirMenu(!menu.classList.contains('aberto')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) abrirMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrirMenu(false); botao.focus(); }
  });

  // Destaque da seção atual
  var links = [].slice.call(menu.querySelectorAll('a[href^="#"]'));
  if (links.length) {
    var secoes = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var aoRolar = function () {
      var marca = window.scrollY + 160, atual = -1;
      secoes.forEach(function (s, i) { if (s && s.offsetTop <= marca) atual = i; });
      links.forEach(function (a, i) { a.classList.toggle('ativo', i === atual); });
    };
    window.addEventListener('scroll', aoRolar, { passive: true });
    aoRolar();
  }

  // Filtro
  var filtros = document.getElementById('filtros');
  if (filtros) filtros.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var cat = b.dataset.filtro, n = 0;
    filtros.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    document.querySelectorAll('#gradeProdutos .card').forEach(function (c) {
      var mostrar = !cat || c.dataset.categoria === cat;
      c.hidden = !mostrar; if (mostrar) n++;
    });
    document.getElementById('filtroAviso').textContent = n + ' produtos na lista';
  });
})();
